# MyInventory 数据模型

个人家用库存管理 MVP 的云数据库集合定义。环境为微信云开发，单用户（按 `_openid` 隔离）。

## 集合：`items`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | 文档 ID |
| `_openid` | string | 自动 | 所有者 openid（云开发自动写入） |
| `name` | string | 是 | 物品名称 |
| `barcode` | string | 否 | 条形码 |
| `category` | string | 否 | 分类（食品、工具等） |
| `location` | string | 否 | 存放位置 |
| `unit` | string | 否 | 单位，默认「个」 |
| `quantity` | number | 是 | 当前数量 |
| `lowStockThreshold` | number | 否 | 低库存阈值，默认 2 |
| `expiryDate` | date | 否 | 保质期（P1 预留，MVP 未实现） |
| `note` | string | 否 | 备注 |
| `createdAt` | date | 否 | 创建时间 |
| `updatedAt` | date | 否 | 更新时间 |

### 索引建议

- `barcode`：扫码查询
- `updatedAt`：列表排序

## 集合：`stock_logs`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `_id` | string | 自动 | 文档 ID |
| `_openid` | string | 自动 | 所有者 openid |
| `itemId` | string | 是 | 关联 items._id |
| `itemName` | string | 是 | 物品名称（冗余，便于列表展示） |
| `type` | string | 是 | `in` 入库 / `out` 出库 |
| `delta` | number | 是 | 变动数量（正数） |
| `reason` | string | 否 | `purchase` / `consume` / `discard` / `gift` / `other` |
| `note` | string | 否 | 备注 |
| `createdAt` | date | 是 | 流水时间 |

## 库存变更规则

1. **入库/出库**必须通过云函数 `stock` 执行，以保证：
   - `items.quantity` 与 `stock_logs` 一致；
   - 出库后 `quantity >= 0`。
2. **新增/编辑物品**可在客户端直接写 `items`（MVP 允许手调 quantity；出入库仍走云函数）。

## 数据库安全规则（云控制台配置）

在 [云开发控制台](https://console.cloud.tencent.com/tcb) → 数据库 → 权限设置：

**items**

```json
{
  "read": "doc._openid == auth.openid",
  "write": "doc._openid == auth.openid"
}
```

**stock_logs**

```json
{
  "read": "doc._openid == auth.openid",
  "write": "doc._openid == auth.openid"
}
```

> 生产环境可进一步限制 `stock_logs` 仅允许云函数写入；MVP 阶段上述规则已满足单用户自用。

## 云函数

| 名称 | 说明 |
|------|------|
| `login` | 返回当前用户 `openid` |
| `stock` | 入库/出库：更新 quantity + 写入 stock_logs，出库不可为负 |

部署：微信开发者工具或 `miniprogram-ci` 上传后，在云开发控制台为每个云函数执行「上传并部署」。
