#!/usr/bin/env bash
# 귀농생활2를 Oracle 서버에 올려요: 빌드(모델은 파일로, 질감 그대로) → www · 서버 코드 올리기 → 서비스 다시 켜기 → 주소 확인
# 사용 (저장소 폴더에서): bash guinong2/tools/deploy.sh
#   KEY  : SSH 개인 키 (기본 ~/.ssh/oracle_village.key — 키 파일은 저장소에 넣지 않아요)
#   DEST : 접속 (기본 ubuntu@140.238.11.169)
set -euo pipefail
KEY="${KEY:-$HOME/.ssh/oracle_village.key}"
DEST="${DEST:-ubuntu@140.238.11.169}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SSH=(ssh -i "$KEY" -o BatchMode=yes -o StrictHostKeyChecking=accept-new)

PY=python3; command -v python3 >/dev/null && python3 -c '' 2>/dev/null || PY=python
"$PY" "$ROOT/tools/build.py"
test -f "$ROOT/dist/index.html"

# 묶어서 한 번에 보내요 (tar → ssh). www는 새 폴더에 풀고 바꿔 끼워서, 올리는 동안에도 옛 화면이 깨지지 않게
tar -C "$ROOT/dist" -czf - index.html studio.html models yc | "${SSH[@]}" "$DEST" 'set -e; rm -rf /opt/guinong2/www.new && mkdir -p /opt/guinong2/www.new && tar -C /opt/guinong2/www.new -xzf - && rm -rf /opt/guinong2/www.old && { [ -d /opt/guinong2/www ] && mv /opt/guinong2/www /opt/guinong2/www.old || true; } && mv /opt/guinong2/www.new /opt/guinong2/www'
tar -C "$ROOT/server" -czf - server.js package.json | "${SSH[@]}" "$DEST" 'tar -C /opt/guinong2/app -xzf - && sudo systemctl restart guinong2 && sleep 1 && systemctl is-active guinong2 && curl -fsS http://127.0.0.1:8091/api/health && echo'
SITE="$("${SSH[@]}" "$DEST" "sed -n '1s/ {//p' /etc/caddy/sites/guinong2.caddy")"
echo "올렸어요: https://${SITE}"
