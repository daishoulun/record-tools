function createId() {
  const a = Date.now().toString(36);
  const b = Math.random().toString(36).slice(2, 8);
  return `${a}${b}`;
}

module.exports = {
  createId,
};

