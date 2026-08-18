const { getItemsCollection, changeStock } = require('../../utils/db')
const { REASON_OPTIONS } = require('../../utils/constants')

Page({
  data: {
    items: [],
    itemId: '',
    selectedItem: null,
    delta: 1,
    reasonIndex: 1,
    reasonOptions: REASON_OPTIONS,
    note: '',
    submitting: false
  },

  onLoad(options) {
    if (options.itemId) {
      this.setData({ itemId: options.itemId })
    }
    this.loadItems()
  },

  loadItems() {
    return getItemsCollection()
      .orderBy('name', 'asc')
      .limit(100)
      .get()
      .then(res => {
        const items = res.data || []
        this.setData({ items })
        if (this.data.itemId) {
          const selected = items.find(i => i._id === this.data.itemId)
          if (selected) this.setData({ selectedItem: selected })
        }
      })
  },

  onItemChange(e) {
    const index = Number(e.detail.value)
    const selectedItem = this.data.items[index]
    this.setData({
      itemId: selectedItem ? selectedItem._id : '',
      selectedItem
    })
  },

  onDeltaInput(e) {
    this.setData({ delta: Number(e.detail.value) || 0 })
  },

  onReasonChange(e) {
    this.setData({ reasonIndex: Number(e.detail.value) })
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  onSubmit() {
    const { itemId, delta, selectedItem, reasonIndex, reasonOptions, note, submitting } = this.data
    if (submitting) return
    if (!itemId) {
      wx.showToast({ title: '请选择物品', icon: 'none' })
      return
    }
    if (!delta || delta <= 0) {
      wx.showToast({ title: '出库数量须为正数', icon: 'none' })
      return
    }
    if (selectedItem && delta > selectedItem.quantity) {
      wx.showToast({ title: '出库数量不能超过库存', icon: 'none' })
      return
    }

    this.setData({ submitting: true })
    const reason = reasonOptions[reasonIndex].value

    changeStock(itemId, 'out', delta, reason, note)
      .then(res => {
        const result = res.result || {}
        if (!result.success) {
          wx.showToast({ title: result.error || '出库失败', icon: 'none' })
          return
        }
        wx.showToast({ title: '出库成功' })
        setTimeout(() => wx.navigateBack(), 500)
      })
      .catch(() => wx.showToast({ title: '出库失败', icon: 'none' }))
      .finally(() => this.setData({ submitting: false }))
  }
})
