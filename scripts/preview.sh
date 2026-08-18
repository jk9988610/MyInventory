#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ -z "${WECHAT_APPID:-}" ]]; then
  echo "错误：请设置环境变量 WECHAT_APPID"
  echo "示例：export WECHAT_APPID=wx********"
  exit 1
fi

if [[ -z "${WECHAT_PRIVATE_KEY_PATH:-}" ]]; then
  WECHAT_PRIVATE_KEY_PATH="${HOME}/.wechat-miniprogram/private.${WECHAT_APPID}.key"
fi

if [[ ! -f "$WECHAT_PRIVATE_KEY_PATH" ]]; then
  echo "错误：未找到上传密钥 $WECHAT_PRIVATE_KEY_PATH"
  echo "请在微信公众平台下载 private.<appid>.key 并放到上述路径（chmod 600）"
  exit 1
fi

QRCODE_FILE="${HOME}/wechat-preview.txt"

echo "正在生成预览二维码（AppID: $WECHAT_APPID）…"

npx miniprogram-ci preview \
  --pp ./miniprogram \
  --pkp "$WECHAT_PRIVATE_KEY_PATH" \
  --appid "$WECHAT_APPID" \
  --project-path . \
  --qrcode-format terminal \
  --qrcode-output-dest "$QRCODE_FILE"

echo ""
echo "======== 预览二维码 ========"
cat "$QRCODE_FILE"
echo "============================"
echo "用微信扫描上方二维码进行真机预览"
