const DEFAULT_PORTAL_MODULES = [
  {
    appKey: 'sgzzlb',
    title: '三国志战略版',
    description: '抽卡记录、卡包与武将配置',
    route: '/pages/apps/sgzzlb/index',
    enabled: true,
    sort: 10,
  },
  {
    appKey: 'tax',
    title: '税率',
    description: '社保公积金与个税计算（待开发）',
    route: '',
    enabled: false,
    sort: 20,
  },
];

const DEFAULT_SGZZLB_PACKS = [
  { packKey: 'mingjiang', name: '名将', enabled: true, sort: 10 },
  { packKey: 'xunfang', name: '寻访', enabled: true, sort: 20 },
  { packKey: 'baye', name: '霸业', enabled: true, sort: 30 },
];

const DEFAULT_SGZZLB_HEROES = [
  { id: 'cao_cao', name: '曹操', camp: '魏', rarity: 'orange', isCore: true, enabled: true },
  { id: 'hao_zhao', name: '郝昭', camp: '魏', rarity: 'orange', isCore: true, enabled: true },
  { id: 'si_ma_yi', name: '司马懿', camp: '魏', rarity: 'orange', isCore: false, enabled: true },
  { id: 'zhang_liao', name: '张辽', camp: '魏', rarity: 'orange', isCore: false, enabled: true },
  { id: 'xun_you', name: '荀攸', camp: '魏', rarity: 'orange', isCore: false, enabled: true },
  { id: 'zhang_chun_hua', name: '张春华', camp: '魏', rarity: 'orange', isCore: false, enabled: true },
  { id: 'guo_jia', name: '郭嘉', camp: '魏', rarity: 'orange', isCore: false, enabled: true },
];

const DEFAULT_SGZZLB_ACCOUNTS = [
  { id: 'acc_default', name: 'PK5', createdAt: Date.now() },
];

module.exports = {
  DEFAULT_PORTAL_MODULES,
  DEFAULT_SGZZLB_PACKS,
  DEFAULT_SGZZLB_HEROES,
  DEFAULT_SGZZLB_ACCOUNTS,
};

