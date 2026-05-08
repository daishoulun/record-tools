const data = require('../../../../utils/data');

function chunkCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize));
}

Page({
  data: {
    accounts: [],
    accountNames: [],
    activeAccountId: '',
    activeAccountName: '',
    packs: [],
    activePackKey: '',
    activePackName: '',
    state: { pageSize: 30, currentPage: 1, slots: [] },
    page: 1,
    pageCount: 1,
    gridSlots: [],
    orangeCount: 0,
    pityLeft: 6,
    showOrangePicker: false,
    heroChoices: [],
    heroQuery: '',
  },
  onLoad() {
    data.ensureAll();
    const accounts = data.getSgzzlbAccounts();
    const activeAccountId = data.getActiveAccountId() || (accounts[0] ? accounts[0].id : '');
    const packs = data.getSgzzlbPacks().filter((x) => x.enabled);
    const activePackKey = packs[0] ? packs[0].packKey : '';
    this.setData({
      accounts,
      accountNames: accounts.map((x) => x.name),
      activeAccountId,
      activeAccountName: accounts.find((x) => x.id === activeAccountId)?.name || '账号',
      packs,
      activePackKey,
      activePackName: packs.find((x) => x.packKey === activePackKey)?.name || '',
    });
    this.refresh();
  },
  onShow() {
    this.refresh();
  },
  refresh() {
    const accounts = data.getSgzzlbAccounts();
    const activeAccountId = data.getActiveAccountId() || (accounts[0] ? accounts[0].id : '');
    const packs = data.getSgzzlbPacks().filter((x) => x.enabled);
    const activePackKey = this.data.activePackKey || (packs[0] ? packs[0].packKey : '');
    const state = data.getDrawState(activeAccountId, activePackKey);
    const total = state.slots.length;
    const pageCount = chunkCount(total === 0 ? 1 : total, state.pageSize);
    const page = Math.min(Math.max(1, state.currentPage || 1), pageCount);
    const start = (page - 1) * state.pageSize;
    const slice = state.slots.slice(start, start + state.pageSize);

    const padded = [];
    for (let i = 0; i < state.pageSize; i += 1) {
      const s = slice[i];
      if (!s) {
        padded.push({ id: `empty_${page}_${i}`, kind: 'empty', label: '待抽', isEmpty: true });
      } else if (s.kind === 'orange') {
        padded.push({ id: s.id, kind: 'orange', label: s.heroName || '橙卡' });
      } else if (s.kind === 'purple') {
        padded.push({ id: s.id, kind: 'purple', label: '紫卡' });
      } else {
        padded.push({ id: s.id, kind: 'blue', label: '蓝卡' });
      }
    }

    const orangeCount = state.slots.filter((x) => x.kind === 'orange').length;
    const pityLeft = this.calcPityLeft(state.slots);
    const heroes = data.getSgzzlbHeroes().filter((x) => x.enabled);
    const heroChoices = this.filterHeroChoices(heroes);

    this.setData({
      accounts,
      accountNames: accounts.map((x) => x.name),
      activeAccountId,
      activeAccountName: accounts.find((x) => x.id === activeAccountId)?.name || '账号',
      packs,
      activePackKey,
      activePackName: packs.find((x) => x.packKey === activePackKey)?.name || '',
      state: { ...state, currentPage: page },
      page,
      pageCount,
      gridSlots: padded,
      orangeCount,
      pityLeft,
      heroChoices,
    });
  },
  calcPityLeft(slots) {
    const recent = (Array.isArray(slots) ? slots : []).slice().reverse();
    let sinceOrange = 0;
    for (let i = 0; i < recent.length; i += 1) {
      const s = recent[i];
      if (s.kind === 'orange') break;
      sinceOrange += 1;
    }
    const mod = sinceOrange % 6;
    const left = 6 - mod;
    return left === 0 ? 6 : left;
  },
  onPickAccount(e) {
    const idx = parseInt(e.detail.value, 10);
    const accounts = data.getSgzzlbAccounts();
    const acc = accounts[idx];
    if (!acc) return;
    data.setActiveAccountId(acc.id);
    this.setData({ activeAccountId: acc.id, activeAccountName: acc.name });
    this.refresh();
  },
  addAccount() {
    wx.showModal({
      title: '新增账号',
      editable: true,
      placeholderText: '例如 PK5',
      success: (res) => {
        if (!res.confirm) return;
        const name = res.content || '新账号';
        data.addSgzzlbAccount(String(name).trim());
        this.refresh();
      },
    });
  },
  deleteAccount() {
    const accounts = data.getSgzzlbAccounts();
    const current = this.data.activeAccountId;
    const name = accounts.find((x) => x.id === current)?.name || '';
    wx.showModal({
      title: '删除账号',
      content: `确认删除账号：${name}？（本地数据会一并移除）`,
      success: (res) => {
        if (!res.confirm) return;
        data.deleteSgzzlbAccount(current);
        this.refresh();
      },
    });
  },
  switchPack(e) {
    const packKey = e.currentTarget.dataset.packkey;
    this.setData({ activePackKey: packKey });
    this.refresh();
  },
  prevPage() {
    const state = data.getDrawState(this.data.activeAccountId, this.data.activePackKey);
    const next = Math.max(1, (state.currentPage || 1) - 1);
    data.getDrawState(this.data.activeAccountId, this.data.activePackKey);
    const key = `sgzzlb.draw.${this.data.activeAccountId}.${this.data.activePackKey}`;
    const storage = require('../../../../utils/storage');
    storage.set(key, { ...state, currentPage: next });
    this.refresh();
  },
  nextPage() {
    const state = data.getDrawState(this.data.activeAccountId, this.data.activePackKey);
    const total = state.slots.length;
    const pageCount = chunkCount(total === 0 ? 1 : total, state.pageSize);
    const next = Math.min(pageCount, (state.currentPage || 1) + 1);
    const key = `sgzzlb.draw.${this.data.activeAccountId}.${this.data.activePackKey}`;
    const storage = require('../../../../utils/storage');
    storage.set(key, { ...state, currentPage: next });
    this.refresh();
  },
  addBlue() {
    data.addDrawSlot(this.data.activeAccountId, this.data.activePackKey, { kind: 'blue' });
    this.refresh();
  },
  addPurple() {
    data.addDrawSlot(this.data.activeAccountId, this.data.activePackKey, { kind: 'purple' });
    this.refresh();
  },
  openOrangePicker() {
    this.setData({ showOrangePicker: true });
    this.refresh();
  },
  closeOrangePicker() {
    this.setData({ showOrangePicker: false, heroQuery: '' });
    this.refresh();
  },
  onHeroQuery(e) {
    this.setData({ heroQuery: e.detail.value });
    this.refresh();
  },
  filterHeroChoices(list) {
    const q = String(this.data.heroQuery || '').trim();
    return (Array.isArray(list) ? list : [])
      .filter((x) => (q ? String(x.name || '').includes(q) : true))
      .slice()
      .sort((a, b) => {
        if (!!a.isCore !== !!b.isCore) return a.isCore ? -1 : 1;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });
  },
  pickHero(e) {
    const id = e.currentTarget.dataset.id;
    const hero = data.getSgzzlbHeroes().find((x) => x.id === id);
    if (!hero) return;
    data.addDrawSlot(this.data.activeAccountId, this.data.activePackKey, { kind: 'orange', heroId: id, heroName: hero.name });
    this.closeOrangePicker();
    this.refresh();
  },
  tapSlot(e) {
    const id = e.currentTarget.dataset.id;
    if (String(id).startsWith('empty_')) return;
    wx.showActionSheet({
      itemList: ['删除此格'],
      success: (res) => {
        if (res.tapIndex === 0) {
          data.removeDrawSlot(this.data.activeAccountId, this.data.activePackKey, id);
          this.refresh();
        }
      },
    });
  },
  clearSlot(e) {
    const id = e.currentTarget.dataset.id;
    if (String(id).startsWith('empty_')) return;
    data.removeDrawSlot(this.data.activeAccountId, this.data.activePackKey, id);
    this.refresh();
  },
  goHeroConfig() {
    wx.navigateTo({ url: '/pages/admin/module/index?appKey=sgzzlb' });
  },
  noop() {},
});
