const { getItemsCollection } = require('../../utils/db')

Page({
  data: {
    scanning: false,
    lastBarcode: ''
  },

  onShow() {
    // 进入页面自动唤起扫码（主流程 ≤ 3 步）
    if (!this.data.scanning) {
      this.startScan()
    }
  },

  startScan() {
    if (this.data.scanning) return
    this.setData({ scanning: true })

    wx.scanCode({
      onlyFromCamera: false,
      scanType: ['barCode'],
      success: res => {
        const barcode = (res.result || '').trim()
        if (!barcode) {
          wx.showToast({ title: '未识别条码', icon: 'none' })
          return
        }
        this.setData({ lastBarcode: barcode })
        this.handleBarcode(barcode)
      },
      fail: err => {
        if (err.errMsg && err.errMsg.indexOf('cancel') !== -1) {
          return
        }
        wx.showToast({ title: '扫码失败', icon: 'none' })
      },
      complete: () => this.setData({ scanning: false })
    })
  },

  handleBarcode(barcode) {
    getItemsCollection()
      .where({ barcode: barcode })
      .limit(1)
      .get()
      .then(res => {
        const items = res.data || []
        if (items.length > 0) {
          const item = items[0]
          wx.showActionSheet({
            itemList: ['查看/编辑物品', '入库', '出库'],
            success: sheet => {
              if (sheet.tapIndex === 0) {
                wx.navigateTo({ url: `/pages/item-edit/item-edit?id=${item._id}` })
              } else if (sheet.tapIndex === 1) {
                wx.navigateTo({ url: `/pages/stock-in/stock-in?itemId=${item._id}` })
              } else if (sheet.tapIndex === 2) {
                wx.navigateTo({ url: `/pages/stock-out/stock-out?itemId=${item._id}` })
              }
            }
          })
        } else {
          wx.showModal({
            title: '未找到物品',
            content: `条码 ${barcode} 尚未登记，是否新增？`,
            success: modal => {
              if (modal.confirm) {
                wx.navigateTo({ url: `/pages/item-edit/item-edit?barcode=${encodeURIComponent(barcode)}` })
              }
            }
          })
        }
      })
      .catch(() => wx.showToast({ title: '查询失败', icon: 'none' }))
  }
})
