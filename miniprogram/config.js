/**
 * 云开发环境 ID。请在微信公众平台开通云开发后填写。
 * 可复制 config.local.js（不提交 Git）覆盖本文件中的值。
 */
let cloudEnvId = '【待填：cloud1-xxx】'

try {
  const local = require('./config.local.js')
  if (local && local.cloudEnvId) {
    cloudEnvId = local.cloudEnvId
  }
} catch (e) {
  // config.local.js 可选
}

module.exports = {
  cloudEnvId,
  defaultLowStockThreshold: 2
}
