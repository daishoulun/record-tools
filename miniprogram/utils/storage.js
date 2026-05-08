function safeParse(str) {
  try {
    return JSON.parse(str);
  } catch (e) {
    return undefined;
  }
}

function get(key, fallback) {
  const raw = wx.getStorageSync(key);
  if (!raw) return fallback;
  const parsed = safeParse(raw);
  return parsed === undefined ? fallback : parsed;
}

function set(key, value) {
  wx.setStorageSync(key, JSON.stringify(value));
}

function ensure(key, defaultValue) {
  const existed = wx.getStorageSync(key);
  if (!existed) {
    set(key, defaultValue);
    return defaultValue;
  }
  return get(key, defaultValue);
}

function update(key, updater, fallback) {
  const current = get(key, fallback);
  const next = updater(current);
  set(key, next);
  return next;
}

module.exports = {
  get,
  set,
  ensure,
  update,
};

