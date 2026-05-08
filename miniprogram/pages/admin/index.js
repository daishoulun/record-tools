const data = require('../../utils/data');

Page({
  data: {
    modules: [],
    adminEnabled: false,
  },
  onShow() {
    data.ensureAll();
    this.setData({
      modules: data.getPortalModules(),
      adminEnabled: data.getAdminEnabled(),
    });
  },
  openModule(e) {
    const appKey = e.currentTarget.dataset.appkey;
    wx.navigateTo({ url: `/pages/admin/module/index?appKey=${encodeURIComponent(appKey)}` });
  },
});

