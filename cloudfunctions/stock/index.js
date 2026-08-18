const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { itemId, type, delta, reason, note } = event

  if (!itemId || !type || !delta || delta <= 0) {
    return { success: false, error: '参数无效：需要 itemId、type(in/out)、正数 delta' }
  }

  if (type !== 'in' && type !== 'out') {
    return { success: false, error: 'type 必须是 in 或 out' }
  }

  try {
    const itemRes = await db.collection('items').doc(itemId).get()
    const item = itemRes.data

    if (!item) {
      return { success: false, error: '物品不存在' }
    }

    if (item._openid !== openid) {
      return { success: false, error: '无权操作该物品' }
    }

    const currentQty = Number(item.quantity) || 0
    let newQuantity = currentQty

    if (type === 'in') {
      newQuantity = currentQty + Number(delta)
    } else {
      newQuantity = currentQty - Number(delta)
      if (newQuantity < 0) {
        return { success: false, error: '库存不足，无法出库' }
      }
    }

    await db.collection('items').doc(itemId).update({
      data: {
        quantity: newQuantity,
        updatedAt: db.serverDate()
      }
    })

    await db.collection('stock_logs').add({
      data: {
        itemId,
        itemName: item.name,
        type,
        delta: Number(delta),
        reason: reason || '',
        note: note || '',
        createdAt: db.serverDate()
      }
    })

    return { success: true, quantity: newQuantity }
  } catch (err) {
    console.error('stock error', err)
    return { success: false, error: err.message || '库存变更失败' }
  }
}
