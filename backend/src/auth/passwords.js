const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');

const hashPassword = (p) => {
  const s = randomBytes(16).toString('hex');
  return s + ':' + scryptSync(p, s, 64).toString('hex');
};

const verifyPassword = (p, h) => {
  const [s, k] = h.split(':');
  return timingSafeEqual(scryptSync(p, s, 64), Buffer.from(k, 'hex'));
};

module.exports = { hashPassword, verifyPassword };
