const data = require('../../utils/data');

Page({
  data: {
    modules: [],
  },
  onShow() {
    data.ensureAll();
    const modules = data
      .getPortalModules()
      .filter((x) => x.enabled)
      .filter((x) => !!x.title);
    this.setData({ modules });
  },
  onTapModule(e) {
    const appKey = e.currentTarget.dataset.appkey;
    const modules = data.getPortalModules();
    const item = modules.find((x) => x.appKey === appKey);
    if (!item || !item.route) {
      wx.showToast({ title: '暂未开放', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: item.route });
  },
  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/index' });
  },
});

