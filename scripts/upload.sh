#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

VERSION="${1:-0.1.0}"
DESC="${2:-mvp upload from termux}"

if [[ -z "${WECHAT_APPID:-}" ]]; then
  echo "错误：请设置环境变量 WECHAT_APPID"
  exit 1
fi

if [[ -z "${WECHAT_PRIVATE_KEY_PATH:-}" ]]; then
  WECHAT_PRIVATE_KEY_PATH="${HOME}/.wechat-miniprogram/private.${WECHAT_APPID}.key"
fi

if [[ ! -f "$WECHAT_PRIVATE_KEY_PATH" ]]; then
  echo "错误：未找到上传密钥 $WECHAT_PRIVATE_KEY_PATH"
  exit 1
fi

echo "正在上传体验版 v${VERSION} …"

npx miniprogram-ci upload \
  --pp ./miniprogram \
  --pkp "$WECHAT_PRIVATE_KEY_PATH" \
  --appid "$WECHAT_APPID" \
  --project-path . \
  --version "$VERSION" \
  --desc "$DESC"

echo "上传完成。请在微信公众平台或小程序助手设为体验版。"
