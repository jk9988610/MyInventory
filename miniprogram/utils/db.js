const db = wx.cloud.database()

const DEFAULT_LOW_STOCK = 2

function getItemsCollection() {
  return db.collection('items')
}

function getStockLogsCollection() {
  return db.collection('stock_logs')
}

function isLowStock(item) {
  const threshold = item.lowStockThreshold != null ? item.lowStockThreshold : DEFAULT_LOW_STOCK
  return item.quantity <= threshold
}

function formatDateTime(date) {
  if (!date) return ''
  const d = date instanceof Date ? date : new Date(date)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function startOfToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function changeStock(itemId, type, delta, reason, note) {
  return wx.cloud.callFunction({
    name: 'stock',
    data: { itemId, type, delta, reason, note }
  })
}

module.exports = {
  db,
  getItemsCollection,
  getStockLogsCollection,
  isLowStock,
  formatDateTime,
  startOfToday,
  changeStock,
  DEFAULT_LOW_STOCK
}
