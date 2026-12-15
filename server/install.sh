#!/usr/bin/env bash
# Установка и обновление сервера FlipLab на Ubuntu 24.04 или Debian 12.
# Запуск:  curl -fsSL https://raw.githubusercontent.com/w1ldpetr/fliplab-play/main/server/install.sh | sudo bash
# Свой домен: ... | sudo DOMAIN=api.example.ru bash
set -euo pipefail
SRC="${SRC:-https://raw.githubusercontent.com/w1ldpetr/fliplab-play/main/server}"
ENVF=/etc/fliplab.env
say(){ printf '\n\033[1;32m%s\033[0m\n' "$*"; }
die(){ printf '\n\033[1;31m%s\033[0m\n' "$*" >&2; exit 1; }

main(){
  [ "$(id -u)" = 0 ] || die "Запусти от root (или через sudo)."
  command -v apt-get >/dev/null || die "Нужна Ubuntu 24.04 или Debian 12."

  . /etc/os-release
  case "${ID:-} ${VERSION_ID:-}" in "ubuntu 24"*|"ubuntu 25"*|"ubuntu 26"*|"debian 12"*|"debian 13"*) ;; *) die "Нужна Ubuntu 24.04 или Debian 12, а здесь ${PRETTY_NAME:-неизвестная система}.";; esac

  # Ничего не меняем, если порты сайта уже заняты другой программой.
  local busy
  busy=$(ss -Hltnp '( sport = :80 or sport = :443 )' | grep -v '"caddy"' || true)
  [ -z "$busy" ] || die "Порты 80/443 уже заняты другой программой. Ничего не изменено. Пришли Claude эту строку:
$busy"

  # Номер бота: только цифры до двоеточия. Токен не нужен и не сохраняется.
  local id="${BOT_ID:-}" dom="${DOMAIN:-}"
  if [ -f "$ENVF" ]; then
    [ -n "$id" ] || id=$(sed -n 's/^BOT_ID=//p' "$ENVF")
    [ -n "$dom" ] || dom=$(sed -n 's/^DOMAIN=//p' "$ENVF")
  fi
  if [ -z "$id" ]; then
    printf '\nНомер бота @fliplab_game_bot (цифры ДО двоеточия в токене): ' >/dev/tty
    read -r id </dev/tty
  fi
  id="${id%%:*}"; id="${id//[[:space:]]/}"
  [[ "$id" =~ ^[0-9]{6,15}$ ]] || die "Номер бота должен состоять только из цифр."

  if [ -z "$dom" ]; then
    local ip; ip=$(ip -4 route get 1.1.1.1 | sed -n 's/.* src \([0-9.]*\).*/\1/p')
    case "$ip" in ''|10.*|192.168.*|172.1[6-9].*|172.2[0-9].*|172.3[01].*|100.*) ip=$(curl -4fsS --max-time 10 https://api.ipify.org);; esac
    [[ "$ip" =~ ^[0-9]+(\.[0-9]+){3}$ ]] || die "Не удалось узнать адрес сервера."
    dom="${ip//./-}.sslip.io"
  fi
  [[ "$dom" =~ ^[A-Za-z0-9.-]+$ ]] || die "Неверный домен: $dom"

  say "1/4 Ставлю программы"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y -qq python3 python3-cryptography curl ca-certificates cron caddy >/dev/null

  say "2/4 Ставлю сервер FlipLab"
  id fliplab >/dev/null 2>&1 || useradd --system --home /var/lib/fliplab --shell /usr/sbin/nologin fliplab
  install -d -o fliplab -g fliplab -m 700 /var/lib/fliplab /var/lib/fliplab/backup
  install -d -m 755 /opt/fliplab
  curl -fsSL "$SRC/server.py" -o /opt/fliplab/server.py.new
  python3 -c 'import ast,sys;ast.parse(open(sys.argv[1]).read())' /opt/fliplab/server.py.new
  mv /opt/fliplab/server.py.new /opt/fliplab/server.py
  printf 'BOT_ID=%s\nDOMAIN=%s\n' "$id" "$dom" >"$ENVF"; chmod 644 "$ENVF"

  cat >/etc/systemd/system/fliplab.service <<'U'
[Unit]
Description=FlipLab server
After=network.target
[Service]
User=fliplab
EnvironmentFile=/etc/fliplab.env
ExecStart=/usr/bin/python3 /opt/fliplab/server.py
Restart=always
RestartSec=3
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/fliplab
MemoryMax=300M
[Install]
WantedBy=multi-user.target
U
  cat >/usr/local/bin/fliplab <<'U'
#!/bin/sh
# fliplab players | fliplab admin КОД | fliplab update
[ "$(id -u)" = 0 ] || exec sudo "$0" "$@"
if [ "$1" = update ]; then curl -fsSL https://raw.githubusercontent.com/w1ldpetr/fliplab-play/main/server/install.sh | bash; exit $?; fi
cd /var/lib/fliplab && exec runuser -u fliplab -- python3 /opt/fliplab/server.py "${@:-players}"
U
  chmod 755 /usr/local/bin/fliplab
  # Копия базы каждую ночь, хранится неделя.
  echo '17 4 * * * fliplab /usr/bin/python3 /opt/fliplab/server.py backup /var/lib/fliplab/backup/$(date +\%u).db >/dev/null 2>&1' >/etc/cron.d/fliplab
  systemctl daemon-reload
  systemctl enable -q fliplab
  systemctl restart fliplab

  say "3/4 Включаю защищённый адрес https://$dom"
  local C=/etc/caddy/Caddyfile
  printf '%s {\n\trequest_body {\n\t\tmax_size 64KB\n\t}\n\treverse_proxy 127.0.0.1:8090\n}\n' "$dom" >/etc/caddy/fliplab.caddy
  if ! grep -q '^import /etc/caddy/fliplab.caddy' "$C" 2>/dev/null; then
    [ -f "$C" ] && cp "$C" "$C.before-fliplab"
    # Стандартный файл-заглушку Caddy заменяем, а твой собственный только дополняем.
    if [ ! -s "$C" ] || grep -q 'The Caddyfile is an easy way' "$C"; then echo 'import /etc/caddy/fliplab.caddy' >"$C"
    else printf '\nimport /etc/caddy/fliplab.caddy\n' >>"$C"; fi
  fi
  caddy validate --config "$C" --adapter caddyfile >/dev/null 2>&1 || die "Ошибка в $C. Прежний файл: $C.before-fliplab"
  if command -v ufw >/dev/null && ufw status | grep -q 'Status: active'; then ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; fi
  systemctl enable -q caddy
  systemctl restart caddy

  say "4/4 Проверяю"
  local i
  for i in $(seq 1 30); do
    if curl -fsS --max-time 5 "https://$dom/health" 2>/dev/null | grep -q '"ok":true'; then
      say "Готово! Пришли Claude этот адрес:  https://$dom"; exit 0; fi
    sleep 3
  done
  curl -fsS http://127.0.0.1:8090/health >/dev/null 2>&1 || { journalctl -u fliplab -n 15 --no-pager; die "Сервер FlipLab не запустился. Пришли Claude текст выше."; }
  journalctl -u caddy -n 15 --no-pager | cut -c1-300
  die "Сервер работает, но https-адрес пока не открылся. Проверь, что порты 80 и 443 открыты, и пришли Claude текст выше."
}
main "$@"
