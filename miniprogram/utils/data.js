const storage = require('./storage');
const { createId } = require('./id');
const {
  DEFAULT_PORTAL_MODULES,
  DEFAULT_SGZZLB_PACKS,
  DEFAULT_SGZZLB_HEROES,
  DEFAULT_SGZZLB_ACCOUNTS,
} = require('./defaults');

const KEYS = {
  portalModules: 'app.portal.modules',
  adminEnabled: 'app.admin.enabled',
  userProfile: 'app.user.profile',
  sgzzlbPacks: 'sgzzlb.packs',
  sgzzlbHeroes: 'sgzzlb.heroes',
  sgzzlbAccounts: 'sgzzlb.accounts',
  sgzzlbActiveAccountId: 'sgzzlb.activeAccountId',
};

function ensureAll() {
  storage.ensure(KEYS.portalModules, DEFAULT_PORTAL_MODULES);
  storage.ensure(KEYS.sgzzlbPacks, DEFAULT_SGZZLB_PACKS);
  storage.ensure(KEYS.sgzzlbHeroes, DEFAULT_SGZZLB_HEROES);
  storage.ensure(KEYS.sgzzlbAccounts, DEFAULT_SGZZLB_ACCOUNTS);
  const accounts = storage.get(KEYS.sgzzlbAccounts, DEFAULT_SGZZLB_ACCOUNTS);
  const current = storage.get(KEYS.sgzzlbActiveAccountId, '');
  if (!current && accounts.length) storage.set(KEYS.sgzzlbActiveAccountId, accounts[0].id);
}

function getPortalModules() {
  ensureAll();
  return storage.get(KEYS.portalModules, DEFAULT_PORTAL_MODULES)
    .slice()
    .sort((a, b) => (a.sort || 0) - (b.sort || 0));
}

function upsertPortalModule(moduleItem) {
  ensureAll();
  return storage.update(
    KEYS.portalModules,
    (list) => {
      const next = Array.isArray(list) ? list.slice() : [];
      const idx = next.findIndex((x) => x.appKey === moduleItem.appKey);
      if (idx >= 0) next[idx] = { ...next[idx], ...moduleItem };
      else next.push({ ...moduleItem });
      return next;
    },
    DEFAULT_PORTAL_MODULES
  );
}

function deletePortalModule(appKey) {
  ensureAll();
  return storage.update(
    KEYS.portalModules,
    (list) => (Array.isArray(list) ? list.filter((x) => x.appKey !== appKey) : []),
    DEFAULT_PORTAL_MODULES
  );
}

function getAdminEnabled() {
  return !!storage.get(KEYS.adminEnabled, false);
}

function setAdminEnabled(enabled) {
  storage.set(KEYS.adminEnabled, !!enabled);
}

function getUserProfile() {
  return storage.get(KEYS.userProfile, null);
}

function setUserProfile(profile) {
  storage.set(KEYS.userProfile, profile);
}

function getSgzzlbPacks() {
  ensureAll();
  return storage.get(KEYS.sgzzlbPacks, DEFAULT_SGZZLB_PACKS)
    .slice()
    .sort((a, b) => (a.sort || 0) - (b.sort || 0));
}

function upsertSgzzlbPack(pack) {
  ensureAll();
  const item = { ...pack };
  if (!item.packKey) item.packKey = createId();
  return storage.update(
    KEYS.sgzzlbPacks,
    (list) => {
      const next = Array.isArray(list) ? list.slice() : [];
      const idx = next.findIndex((x) => x.packKey === item.packKey);
      if (idx >= 0) next[idx] = { ...next[idx], ...item };
      else next.push(item);
      return next;
    },
    DEFAULT_SGZZLB_PACKS
  );
}

function deleteSgzzlbPack(packKey) {
  ensureAll();
  return storage.update(
    KEYS.sgzzlbPacks,
    (list) => (Array.isArray(list) ? list.filter((x) => x.packKey !== packKey) : []),
    DEFAULT_SGZZLB_PACKS
  );
}

function getSgzzlbHeroes() {
  ensureAll();
  return storage.get(KEYS.sgzzlbHeroes, DEFAULT_SGZZLB_HEROES).slice();
}

function upsertSgzzlbHero(hero) {
  ensureAll();
  const item = { ...hero };
  if (!item.id) item.id = createId();
  return storage.update(
    KEYS.sgzzlbHeroes,
    (list) => {
      const next = Array.isArray(list) ? list.slice() : [];
      const idx = next.findIndex((x) => x.id === item.id);
      if (idx >= 0) next[idx] = { ...next[idx], ...item };
      else next.push(item);
      return next;
    },
    DEFAULT_SGZZLB_HEROES
  );
}

function deleteSgzzlbHero(id) {
  ensureAll();
  return storage.update(
    KEYS.sgzzlbHeroes,
    (list) => (Array.isArray(list) ? list.filter((x) => x.id !== id) : []),
    DEFAULT_SGZZLB_HEROES
  );
}

function setHeroCore(id, isCore) {
  ensureAll();
  return storage.update(
    KEYS.sgzzlbHeroes,
    (list) =>
      (Array.isArray(list) ? list : []).map((x) =>
        x.id === id ? { ...x, isCore: !!isCore } : x
      ),
    DEFAULT_SGZZLB_HEROES
  );
}

function getSgzzlbAccounts() {
  ensureAll();
  return storage.get(KEYS.sgzzlbAccounts, DEFAULT_SGZZLB_ACCOUNTS).slice();
}

function addSgzzlbAccount(name) {
  ensureAll();
  const account = { id: createId(), name: name || '新账号', createdAt: Date.now() };
  storage.update(
    KEYS.sgzzlbAccounts,
    (list) => {
      const next = Array.isArray(list) ? list.slice() : [];
      next.push(account);
      return next;
    },
    DEFAULT_SGZZLB_ACCOUNTS
  );
  storage.set(KEYS.sgzzlbActiveAccountId, account.id);
  return account;
}

function deleteSgzzlbAccount(id) {
  ensureAll();
  storage.update(
    KEYS.sgzzlbAccounts,
    (list) => {
      const next = Array.isArray(list) ? list.filter((x) => x.id !== id) : [];
      return next;
    },
    DEFAULT_SGZZLB_ACCOUNTS
  );
  const accounts = getSgzzlbAccounts();
  const current = storage.get(KEYS.sgzzlbActiveAccountId, '');
  if (current === id) {
    storage.set(KEYS.sgzzlbActiveAccountId, accounts[0] ? accounts[0].id : '');
  }
}

function setActiveAccountId(id) {
  storage.set(KEYS.sgzzlbActiveAccountId, id);
}

function getActiveAccountId() {
  ensureAll();
  return storage.get(KEYS.sgzzlbActiveAccountId, '');
}

function drawKey(accountId, packKey) {
  return `sgzzlb.draw.${accountId}.${packKey}`;
}

function ensureDrawState(accountId, packKey) {
  const key = drawKey(accountId, packKey);
  return storage.ensure(key, { pageSize: 30, currentPage: 1, slots: [] });
}

function getDrawState(accountId, packKey) {
  return ensureDrawState(accountId, packKey);
}

function addDrawSlot(accountId, packKey, slot) {
  const key = drawKey(accountId, packKey);
  return storage.update(
    key,
    (state) => {
      const s = state || { pageSize: 30, currentPage: 1, slots: [] };
      const slots = Array.isArray(s.slots) ? s.slots.slice() : [];
      slots.push({ id: createId(), ts: Date.now(), ...slot });
      return { ...s, slots };
    },
    { pageSize: 30, currentPage: 1, slots: [] }
  );
}

function removeDrawSlot(accountId, packKey, slotId) {
  const key = drawKey(accountId, packKey);
  return storage.update(
    key,
    (state) => {
      const s = state || { pageSize: 30, currentPage: 1, slots: [] };
      const slots = Array.isArray(s.slots) ? s.slots.filter((x) => x.id !== slotId) : [];
      return { ...s, slots };
    },
    { pageSize: 30, currentPage: 1, slots: [] }
  );
}

module.exports = {
  getPortalModules,
  upsertPortalModule,
  deletePortalModule,
  getAdminEnabled,
  setAdminEnabled,
  getUserProfile,
  setUserProfile,
  getSgzzlbPacks,
  upsertSgzzlbPack,
  deleteSgzzlbPack,
  getSgzzlbHeroes,
  upsertSgzzlbHero,
  deleteSgzzlbHero,
  setHeroCore,
  getSgzzlbAccounts,
  addSgzzlbAccount,
  deleteSgzzlbAccount,
  setActiveAccountId,
  getActiveAccountId,
  getDrawState,
  addDrawSlot,
  removeDrawSlot,
  ensureAll,
};

