const data = require('../../utils/data');

Page({
  data: {
    profile: {},
    adminEnabled: false,
  },
  onShow() {
    data.ensureAll();
    this.setData({
      profile: data.getUserProfile() || {},
      adminEnabled: data.getAdminEnabled(),
    });
  },
  mockLogin() {
    const profile = data.getUserProfile() || {};
    const next = {
      ...profile,
      nickName: profile.nickName || '你的昵称',
      avatarUrl: profile.avatarUrl || '/images/avatar.png',
      updatedAt: Date.now(),
    };
    data.setUserProfile(next);
    this.setData({ profile: next });
    wx.showToast({ title: '已登录（本地）', icon: 'success' });
  },
  toggleAdmin() {
    const enabled = !data.getAdminEnabled();
    data.setAdminEnabled(enabled);
    this.setData({ adminEnabled: enabled });
    wx.showToast({ title: enabled ? '已开启' : '已关闭', icon: 'none' });
  },
  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/index' });
  },
  goSgzzlb() {
    wx.navigateTo({ url: '/pages/apps/sgzzlb/index' });
  },
});

