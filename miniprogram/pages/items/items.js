const { getItemsCollection } = require('../../utils/db')

Page({
  data: {
    items: [],
    filteredItems: [],
    keyword: '',
    loading: true
  },

  onShow() {
    this.loadItems()
  },

  onPullDownRefresh() {
    this.loadItems().finally(() => wx.stopPullDownRefresh())
  },

  loadItems() {
    this.setData({ loading: true })
    return getItemsCollection()
      .orderBy('updatedAt', 'desc')
      .limit(100)
      .get()
      .then(res => {
        const items = res.data || []
        this.setData({
          items,
          filteredItems: items,
          loading: false
        })
        this.applyFilter(this.data.keyword)
      })
      .catch(err => {
        console.error(err)
        this.setData({ loading: false })
        wx.showToast({ title: '加载失败', icon: 'none' })
      })
  },

  onSearchInput(e) {
    const keyword = e.detail.value
    this.setData({ keyword })
    this.applyFilter(keyword)
  },

  applyFilter(keyword) {
    const k = (keyword || '').trim().toLowerCase()
    if (!k) {
      this.setData({ filteredItems: this.data.items })
      return
    }
    const filtered = this.data.items.filter(item => {
      const name = (item.name || '').toLowerCase()
      const category = (item.category || '').toLowerCase()
      const location = (item.location || '').toLowerCase()
      return name.includes(k) || category.includes(k) || location.includes(k)
    })
    this.setData({ filteredItems: filtered })
  },

  goAdd() {
    wx.navigateTo({ url: '/pages/item-edit/item-edit' })
  },

  goEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/item-edit/item-edit?id=${id}` })
  },

  goStockIn(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/stock-in/stock-in?itemId=${id}` })
  },

  goStockOut(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/stock-out/stock-out?itemId=${id}` })
  }
})
