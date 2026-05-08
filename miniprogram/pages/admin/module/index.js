const data = require('../../../utils/data');

function toInt(v, fallback) {
  const n = parseInt(String(v || ''), 10);
  return Number.isFinite(n) ? n : fallback;
}

Page({
  data: {
    appKey: '',
    isPortal: false,
    title: '',
    subtitle: '',
    tabs: [],
    activeTab: 'portal',
    portalModules: [],
    packs: [],
    heroes: [],
    heroQuery: '',
    heroCamp: 'all',
    campTabs: [
      { key: 'all', label: '全部' },
      { key: '魏', label: '魏' },
      { key: '蜀', label: '蜀' },
      { key: '吴', label: '吴' },
      { key: '群', label: '群' },
      { key: '汉', label: '汉' },
    ],
    campOptions: ['魏', '蜀', '吴', '群', '汉'],
    showEditor: false,
    editorType: '',
    editorTitle: '',
    form: {},
  },
  onLoad(query) {
    data.ensureAll();
    const appKey = query.appKey || '__portal__';
    const isPortal = appKey === '__portal__';
    const isSg = appKey === 'sgzzlb';
    const tabs = [{ key: 'portal', label: isPortal ? '导航卡片' : '入口卡片' }];
    if (isSg) {
      tabs.push({ key: 'packs', label: '卡包' }, { key: 'heroes', label: '英雄' });
    }
    this.setData({
      appKey,
      isPortal,
      tabs,
      activeTab: 'portal',
      title: isPortal ? '门户导航' : (data.getPortalModules().find((x) => x.appKey === appKey)?.title || appKey),
      subtitle: isPortal ? '维护门户多系统导航' : '维护该模块下的配置',
    });
    this.refresh();
  },
  onShow() {
    this.refresh();
  },
  refresh() {
    const allPortal = data.getPortalModules();
    const portalModules = this.data.isPortal
      ? allPortal
      : allPortal.filter((x) => x.appKey === this.data.appKey);
    const packs = data.getSgzzlbPacks();
    const heroesAll = data.getSgzzlbHeroes();
    const heroes = this.filterHeroes(heroesAll);
    this.setData({ portalModules, packs, heroes });
  },
  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.key });
    this.refresh();
  },
  openPortalEditor(e) {
    const mode = e.currentTarget.dataset.mode;
    const appKey = e.currentTarget.dataset.appkey;
    const all = data.getPortalModules();
    const found = all.find((x) => x.appKey === appKey);
    const form = mode === 'edit' && found ? { ...found } : { appKey: '', title: '', description: '', route: '', enabled: true, sort: 10 };
    this.setData({
      showEditor: true,
      editorType: 'portal',
      editorTitle: mode === 'edit' ? '编辑导航卡片' : '新增导航卡片',
      form,
    });
  },
  togglePortalEnabled(e) {
    const appKey = e.currentTarget.dataset.appkey;
    data.upsertPortalModule({ appKey, enabled: !!e.detail.value });
    this.refresh();
  },
  savePortal() {
    const f = this.data.form;
    if (!f.appKey || !f.title) {
      wx.showToast({ title: '请填写 appKey 与标题', icon: 'none' });
      return;
    }
    data.upsertPortalModule({
      appKey: String(f.appKey).trim(),
      title: String(f.title).trim(),
      description: String(f.description || '').trim(),
      route: String(f.route || '').trim(),
      enabled: !!f.enabled,
      sort: toInt(f.sort, 10),
    });
    this.closeEditor();
    this.refresh();
    wx.showToast({ title: '已保存', icon: 'success' });
  },
  deletePortal() {
    const f = this.data.form;
    wx.showModal({
      title: '确认删除',
      content: `删除导航卡片：${f.title}？`,
      success: (res) => {
        if (!res.confirm) return;
        data.deletePortalModule(f.appKey);
        this.closeEditor();
        this.refresh();
        wx.showToast({ title: '已删除', icon: 'none' });
      },
    });
  },
  openPackEditor(e) {
    const mode = e.currentTarget.dataset.mode;
    const packKey = e.currentTarget.dataset.packkey;
    const all = data.getSgzzlbPacks();
    const found = all.find((x) => x.packKey === packKey);
    const form = mode === 'edit' && found ? { ...found } : { packKey: '', name: '', enabled: true, sort: 10 };
    this.setData({
      showEditor: true,
      editorType: 'pack',
      editorTitle: mode === 'edit' ? '编辑卡包' : '新增卡包',
      form,
    });
  },
  togglePackEnabled(e) {
    const packKey = e.currentTarget.dataset.packkey;
    data.upsertSgzzlbPack({ packKey, enabled: !!e.detail.value });
    this.refresh();
  },
  savePack() {
    const f = this.data.form;
    if (!f.name) {
      wx.showToast({ title: '请填写名称', icon: 'none' });
      return;
    }
    data.upsertSgzzlbPack({
      packKey: f.packKey,
      name: String(f.name).trim(),
      enabled: !!f.enabled,
      sort: toInt(f.sort, 10),
    });
    this.closeEditor();
    this.refresh();
    wx.showToast({ title: '已保存', icon: 'success' });
  },
  deletePack() {
    const f = this.data.form;
    wx.showModal({
      title: '确认删除',
      content: `删除卡包：${f.name}？`,
      success: (res) => {
        if (!res.confirm) return;
        data.deleteSgzzlbPack(f.packKey);
        this.closeEditor();
        this.refresh();
        wx.showToast({ title: '已删除', icon: 'none' });
      },
    });
  },
  onHeroQuery(e) {
    this.setData({ heroQuery: e.detail.value });
    this.refresh();
  },
  setHeroCamp(e) {
    this.setData({ heroCamp: e.currentTarget.dataset.key });
    this.refresh();
  },
  filterHeroes(list) {
    const q = String(this.data.heroQuery || '').trim();
    const camp = this.data.heroCamp;
    return (Array.isArray(list) ? list : [])
      .filter((x) => (camp === 'all' ? true : (x.camp || '') === camp))
      .filter((x) => (q ? String(x.name || '').includes(q) : true))
      .slice()
      .sort((a, b) => {
        if (!!a.isCore !== !!b.isCore) return a.isCore ? -1 : 1;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });
  },
  openHeroEditor(e) {
    const mode = e.currentTarget.dataset.mode;
    const id = e.currentTarget.dataset.id;
    const all = data.getSgzzlbHeroes();
    const found = all.find((x) => x.id === id);
    const form = mode === 'edit' && found ? { ...found } : { id: '', name: '', camp: '魏', rarity: 'orange', enabled: true, isCore: false };
    this.setData({
      showEditor: true,
      editorType: 'hero',
      editorTitle: mode === 'edit' ? '编辑武将' : '添加武将',
      form,
    });
  },
  pickCamp(e) {
    const idx = parseInt(e.detail.value, 10);
    const camp = this.data.campOptions[idx] || '魏';
    this.setData({ form: { ...this.data.form, camp } });
  },
  toggleHeroCore(e) {
    const id = e.currentTarget.dataset.id;
    data.setHeroCore(id, !!e.detail.value);
    this.refresh();
  },
  deleteHero(e) {
    const id = e.currentTarget.dataset.id;
    const all = data.getSgzzlbHeroes();
    const found = all.find((x) => x.id === id);
    if (!found) return;
    wx.showModal({
      title: '确认删除',
      content: `删除武将：${found.name}？`,
      success: (res) => {
        if (!res.confirm) return;
        data.deleteSgzzlbHero(id);
        this.refresh();
        wx.showToast({ title: '已删除', icon: 'none' });
      },
    });
  },
  saveHero() {
    const f = this.data.form;
    if (!f.name) {
      wx.showToast({ title: '请填写名称', icon: 'none' });
      return;
    }
    data.upsertSgzzlbHero({
      id: f.id,
      name: String(f.name).trim(),
      camp: String(f.camp || '').trim(),
      rarity: 'orange',
      enabled: !!f.enabled,
      isCore: !!f.isCore,
    });
    this.closeEditor();
    this.refresh();
    wx.showToast({ title: '已保存', icon: 'success' });
  },
  bindForm(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({ form: { ...this.data.form, [field]: value } });
  },
  bindSwitch(e) {
    const field = e.currentTarget.dataset.field;
    const value = !!e.detail.value;
    this.setData({ form: { ...this.data.form, [field]: value } });
  },
  closeEditor() {
    this.setData({ showEditor: false, editorType: '', editorTitle: '', form: {} });
  },
  noop() {},
});
