const { cloudEnvId } = require('./config')

App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      env: cloudEnvId,
      traceUser: true
    })
    this.login()
  },

  login() {
    return wx.cloud.callFunction({ name: 'login' })
      .then(res => {
        const openid = res.result && res.result.openid
        if (openid) {
          this.globalData.openid = openid
        }
        return openid
      })
      .catch(err => {
        console.error('登录失败', err)
        wx.showToast({ title: '登录失败，请检查云开发配置', icon: 'none' })
        return null
      })
  },

  globalData: {
    openid: null
  }
})
