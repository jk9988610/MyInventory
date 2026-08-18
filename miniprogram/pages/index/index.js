const { db, getItemsCollection, getStockLogsCollection, isLowStock, startOfToday } = require('../../utils/db')

Page({
  data: {
    loading: true,
    totalItems: 0,
    todayChanges: 0,
    lowStockItems: [],
    loginReady: false
  },

  onShow() {
    this.ensureLoginAndLoad()
  },

  onPullDownRefresh() {
    this.loadStats().finally(() => wx.stopPullDownRefresh())
  },

  ensureLoginAndLoad() {
    const app = getApp()
    if (app.globalData.openid) {
      this.setData({ loginReady: true })
      return this.loadStats()
    }
    return app.login().then(openid => {
      this.setData({ loginReady: !!openid })
      if (openid) return this.loadStats()
    })
  },

  loadStats() {
    this.setData({ loading: true })
    const itemsCol = getItemsCollection()
    const logsCol = getStockLogsCollection()
    const today = startOfToday()

    return itemsCol.count()
      .then(countRes => {
        const totalItems = countRes.total || 0
        return itemsCol.orderBy('updatedAt', 'desc').limit(200).get()
          .then(itemsRes => {
            const lowStockItems = (itemsRes.data || []).filter(isLowStock)
            return logsCol.where({ createdAt: db.command.gte(today) }).count()
              .then(logRes => {
                this.setData({
                  loading: false,
                  totalItems,
                  todayChanges: logRes.total || 0,
                  lowStockItems
                })
              })
          })
      })
      .catch(err => {
        console.error(err)
        this.setData({ loading: false })
        wx.showToast({ title: '加载失败', icon: 'none' })
      })
  },

  goItems() {
    wx.navigateTo({ url: '/pages/items/items' })
  },

  goStockIn() {
    wx.navigateTo({ url: '/pages/stock-in/stock-in' })
  },

  goStockOut() {
    wx.navigateTo({ url: '/pages/stock-out/stock-out' })
  },

  goScan() {
    wx.navigateTo({ url: '/pages/scan/scan' })
  },

  goItemEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/item-edit/item-edit?id=${id}` })
  }
})
