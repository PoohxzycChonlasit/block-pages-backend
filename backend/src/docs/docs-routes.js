const { getAbsoluteFSPath } = require('swagger-ui-dist');
const { openapi } = require('./openapi');

function registerDocs(app) {
  const assets = getAbsoluteFSPath();

  app.get('/', (_req, res) => res.redirect('/docs/'));

  app.get('/docs/openapi.json', (_req, res) => res.json(openapi));

  for (const name of ['swagger-ui.css', 'swagger-ui-bundle.js']) {
    app.get('/docs/' + name, (_req, res) =>
      res.sendFile(name, { root: assets })
    );
  }

  app.get('/docs', (req, res) => {
    if (req.path === '/docs') return res.redirect('/docs/');

    res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Block Pages API | Swagger UI</title>
  <link rel="stylesheet" href="./swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="./swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      url: './openapi.json',
      dom_id: '#swagger-ui',
      validatorUrl: null,
      persistAuthorization: false,
      queryConfigEnabled: false,
      docExpansion: 'list'
    });
  </script>
</body>
</html>`);
  });
}

module.exports = { registerDocs };
