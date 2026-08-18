# MyInventory

个人家用库存管理微信小程序 MVP。单用户自用，基于微信云开发（云数据库 + 云函数），在 **安卓平板 Termux + Cursor** 环境下开发与真机预览。

规范来源：[Talk 仓库](https://github.com/jk9988610/Talk) → 本仓 `docs/REFERENCE-AGENT-PROMPT.md`、`docs/REFERENCE-PLAN.md`。

## 当前进度

| 阶段 | 状态 | 说明 |
|------|------|------|
| 0 | ✅ | 从 Talk 同步参考文档 |
| 1 | ✅ | 仓库骨架、`preview.sh`、README |
| 2 | ✅ | 物品 CRUD + 列表 + 搜索 |
| 3 | ✅ | 入库/出库 + 首页概览/低库存 |
| 4 | ✅ | 扫码流程 |
| 5 | ✅ | `upload.sh` + SMOKE-TEST |

**待你本地完成**：填写 AppID、上传密钥、云环境 ID，部署云函数后按 `docs/SMOKE-TEST.md` 真机验收。

## 功能（MVP）

- 微信登录（openid，单用户）
- 物品列表：名称、分类、数量、单位、位置、备注、条码
- 新增/编辑/删除物品
- 入库/出库 + 流水记录（云函数校验，出库不可为负）
- 首页：物品总数、今日变动、低库存提醒
- 搜索：名称/分类/位置
- 扫码：已有条码打开物品，无则新增

## 本地配置（必填）

| 变量 / 配置 | 说明 | 示例 |
|-------------|------|------|
| `WECHAT_APPID` | 小程序 AppID | `wx********` |
| `WECHAT_PRIVATE_KEY_PATH` | 代码上传密钥路径 | `~/.wechat-miniprogram/private.wx****.key` |
| 云环境 ID | `miniprogram/config.js` 或 `config.local.js` | `cloud1-xxx` |

```bash
export WECHAT_APPID="【待填】"
export WECHAT_PRIVATE_KEY_PATH="$HOME/.wechat-miniprogram/private.${WECHAT_APPID}.key"
```

复制 `miniprogram/config.local.example.js` 为 `miniprogram/config.local.js` 并填写 `cloudEnvId`（该文件已被 `.gitignore` 忽略）。

## Termux 快速开始

```bash
pkg update && pkg install -y git nodejs-lts
cd ~/projects
git clone https://github.com/jk9988610/MyInventory.git
cd MyInventory
npm install

# 配置密钥（从公众平台下载，勿提交 Git）
mkdir -p ~/.wechat-miniprogram
chmod 600 ~/.wechat-miniprogram/private.*.key

export WECHAT_APPID="你的AppID"
bash scripts/preview.sh    # 终端二维码 → 微信扫码真机预览
bash scripts/upload.sh 0.1.0 "mvp"   # 上传体验版
```

## 云开发初始化（首次）

1. [微信公众平台](https://mp.weixin.qq.com) → 开发 → 云开发 → 开通并创建环境。
2. 云开发控制台 → 数据库 → 新建集合：`items`、`stock_logs`。
3. 配置安全规则（见 `docs/DATA-MODEL.md`）。
4. 上传并部署云函数：`cloudfunctions/login`、`cloudfunctions/stock`。
   - 可用微信开发者工具打开本项目上传；或在 Termux `upload` 后于云控制台部署。
5. 将环境 ID 写入 `miniprogram/config.local.js`。

## 仓库结构

```
miniprogram/          # 小程序页面与逻辑
cloudfunctions/       # login、stock
scripts/              # preview.sh、upload.sh
docs/                 # 数据模型、冒烟测试、Talk 参考文档
project.config.json
package.json
```

## 文档

- [数据模型](docs/DATA-MODEL.md)
- [冒烟测试 / MVP 验收](docs/SMOKE-TEST.md)
- [Agent 提示词参考](docs/REFERENCE-AGENT-PROMPT.md)
- [Termux 落实规划参考](docs/REFERENCE-PLAN.md)

## 安全

- **禁止**将 `private.*.key`、真实 AppID 提交到 Git。
- 密钥仅保存在本机 `~/.wechat-miniprogram/`。

## License

个人项目，按需使用。
