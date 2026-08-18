const REASON_OPTIONS = [
  { value: 'purchase', label: '购买' },
  { value: 'consume', label: '消耗' },
  { value: 'discard', label: '丢弃' },
  { value: 'gift', label: '赠送' },
  { value: 'other', label: '其他' }
]

function getReasonLabel(value) {
  const found = REASON_OPTIONS.find(r => r.value === value)
  return found ? found.label : value || '—'
}

module.exports = {
  REASON_OPTIONS,
  getReasonLabel
}
