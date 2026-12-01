#!/usr/bin/env bash
# 귀농생활2 서버 처음 한 번 설치 (Oracle ARM Ubuntu · 치이카와 마을 서버와 같은 기계).
#  - Node 24 · Caddy 는 이미 깔려 있어요 (치이카와 setup-oracle.sh)
#  - /opt/guinong2/{app,www} · systemd 서비스 guinong2 (127.0.0.1:8091)
#  - Caddy: 기존 Caddyfile(치이카와)은 그대로 두고, 끝에 import /etc/caddy/sites/*.caddy 한 줄만 더해요
#    → 귀농생활2 주소: https://guinong.<ip-대시>.sslip.io (도메인을 사면 sites/guinong2.caddy 의 주소만 바꿔요)
# 사용: bash setup.sh
set -euo pipefail
IP="$(curl -fsS https://api.ipify.org)"
SITE="${SITE:-guinong.${IP//./-}.sslip.io}"

sudo mkdir -p /opt/guinong2/app /opt/guinong2/www /opt/guinong2/data /etc/caddy/sites
sudo chown -R "$USER":"$USER" /opt/guinong2

sudo tee /etc/guinong2.env >/dev/null <<EOF
NODE_ENV=production
PORT=8091
HOST=127.0.0.1
WWW=/opt/guinong2/www
DATA=/opt/guinong2/data
EOF

sudo tee /etc/systemd/system/guinong2.service >/dev/null <<EOF
[Unit]
Description=귀농생활2 서버
After=network-online.target
[Service]
User=${USER}
WorkingDirectory=/opt/guinong2/app
EnvironmentFile=/etc/guinong2.env
ExecStart=/usr/bin/node --no-warnings server.js
Restart=always
RestartSec=5
[Install]
WantedBy=multi-user.target
EOF

sudo tee /etc/caddy/sites/guinong2.caddy >/dev/null <<EOF
${SITE} {
	encode zstd gzip
	reverse_proxy 127.0.0.1:8091
}
EOF
grep -q 'import /etc/caddy/sites/\*.caddy' /etc/caddy/Caddyfile || echo 'import /etc/caddy/sites/*.caddy' | sudo tee -a /etc/caddy/Caddyfile >/dev/null
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
sudo systemctl daemon-reload
sudo systemctl enable guinong2
echo "귀농생활2 주소: https://${SITE}"
