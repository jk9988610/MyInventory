const { getItemsCollection, DEFAULT_LOW_STOCK } = require('../../utils/db')

Page({
  data: {
    id: '',
    isEdit: false,
    form: {
      name: '',
      barcode: '',
      category: '',
      location: '',
      unit: '个',
      quantity: 0,
      lowStockThreshold: DEFAULT_LOW_STOCK,
      note: ''
    },
    saving: false
  },

  onLoad(options) {
    const id = options.id || ''
    const barcode = options.barcode ? decodeURIComponent(options.barcode) : ''
    const updates = { id, isEdit: !!id }
    if (barcode) {
      updates.form = { ...this.data.form, barcode }
    }
    this.setData(updates)
    if (id) {
      this.loadItem(id)
    }
  },

  loadItem(id) {
    getItemsCollection().doc(id).get()
      .then(res => {
        const item = res.data
        if (!item) {
          wx.showToast({ title: '物品不存在', icon: 'none' })
          return
        }
        this.setData({
          form: {
            name: item.name || '',
            barcode: item.barcode || '',
            category: item.category || '',
            location: item.location || '',
            unit: item.unit || '个',
            quantity: item.quantity || 0,
            lowStockThreshold: item.lowStockThreshold != null ? item.lowStockThreshold : DEFAULT_LOW_STOCK,
            note: item.note || ''
          }
        })
      })
      .catch(() => wx.showToast({ title: '加载失败', icon: 'none' }))
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    let value = e.detail.value
    if (field === 'quantity' || field === 'lowStockThreshold') {
      value = value === '' ? 0 : Number(value)
    }
    this.setData({ form: { ...this.data.form, [field]: value } })
  },

  validate() {
    const { name, quantity } = this.data.form
    if (!name || !name.trim()) {
      wx.showToast({ title: '请填写名称', icon: 'none' })
      return false
    }
    if (quantity < 0 || Number.isNaN(quantity)) {
      wx.showToast({ title: '数量不能为负', icon: 'none' })
      return false
    }
    return true
  },

  onSave() {
    if (!this.validate() || this.data.saving) return
    this.setData({ saving: true })

    const { form, id, isEdit } = this.data
    const data = {
      name: form.name.trim(),
      barcode: form.barcode ? form.barcode.trim() : '',
      category: form.category ? form.category.trim() : '',
      location: form.location ? form.location.trim() : '',
      unit: form.unit ? form.unit.trim() : '个',
      quantity: Number(form.quantity) || 0,
      lowStockThreshold: Number(form.lowStockThreshold) || DEFAULT_LOW_STOCK,
      note: form.note ? form.note.trim() : '',
      updatedAt: new Date()
    }

    const col = getItemsCollection()
    const promise = isEdit
      ? col.doc(id).update({ data })
      : col.add({ data: { ...data, createdAt: new Date() } })

    promise
      .then(() => {
        wx.showToast({ title: '已保存' })
        setTimeout(() => wx.navigateBack(), 500)
      })
      .catch(err => {
        console.error(err)
        wx.showToast({ title: '保存失败', icon: 'none' })
      })
      .finally(() => this.setData({ saving: false }))
  },

  onDelete() {
    if (!this.data.isEdit) return
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复，是否继续？',
      success: res => {
        if (!res.confirm) return
        getItemsCollection().doc(this.data.id).remove()
          .then(() => {
            wx.showToast({ title: '已删除' })
            setTimeout(() => wx.navigateBack(), 500)
          })
          .catch(() => wx.showToast({ title: '删除失败', icon: 'none' }))
      }
    })
  }
})
