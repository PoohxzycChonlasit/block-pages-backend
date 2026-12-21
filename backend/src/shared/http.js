const assert = (ok, status, message) => {
  if (!ok) throw Object.assign(new Error(message), { status });
};
const str = (x, n, min = 0) =>
  typeof x === 'string' && x.length >= min && x.length <= n;

function errorHandler(error, _req, res, _next) {
  const status =
    error.code === 'LIMIT_FILE_SIZE'
      ? 413
      : error.status || (error.name === 'MulterError' ? 400 : 500);
  if (status === 500) console.error(error);
  res
    .status(status)
    .json({ error: status === 500 ? 'Internal error' : error.message });
}

module.exports = { assert, str, errorHandler };
