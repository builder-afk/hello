const serverModule = require('../backend/dist/server');
const app = serverModule.default || serverModule;

module.exports = (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const originalPath = url.searchParams.get('__path');

  if (originalPath) {
    url.searchParams.delete('__path');
    const qs = url.searchParams.toString();
    req.url = originalPath + (qs ? `?${qs}` : '');
  }

  return app(req, res);
};
