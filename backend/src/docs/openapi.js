const text = { type: 'string' };
const integer = { type: 'integer' };
const flag = { type: 'boolean' };
const dateTime = { type: 'string', format: 'date-time' };
const array = (items) => ({ type: 'array', items });
const nullableText = { type: ['string', 'null'] };
const object = (properties, required = []) => ({
  type: 'object',
  properties,
  ...(required.length ? { required } : {})
});

const id = (name = 'id') => ({
  name,
  in: 'path',
  required: true,
  schema: text
});

function query(name, schema, example, required = false) {
  return { name, in: 'query', schema, example, required };
}

function jsonBody(schema, example, required = true) {
  return {
    required,
    content: { 'application/json': { schema, example } }
  };
}

function operation(tag, summary, status = 200, options = {}) {
  const { publicRoute = false, responseSchema, ...fields } = options;
  return {
    tags: [tag],
    summary,
    ...(publicRoute ? { security: [] } : {}),
    ...fields,
    responses: {
      [status]: {
        description: status === 204 ? 'No content' : 'Success',
        ...(responseSchema
          ? { content: { 'application/json': { schema: responseSchema } } }
          : {})
      },
      default: { description: 'Request failed; see the returned error' }
    }
  };
}

const login = object({ email: text, password: text }, ['email', 'password']);
const title = object({ title: text }, ['title']);
const version = object({ version: integer }, ['version']);
const position = { parent: nullableText, after: nullableText };

const openapi = {
  openapi: '3.1.0',
  info: {
    title: 'Block Pages API',
    version: '0.1.0',
    description:
      'Start with POST /login using a local demo account. Copy the token, select Authorize, paste the token alone, and try GET /pages. For a request, choose Try it out and then Execute.'
  },
  servers: [{ url: '/' }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer' }
    }
  },
  paths: {
    '/health': {
      get: operation('Health', 'Check API health', 200, { publicRoute: true })
    },
    '/register': {
      post: operation('Accounts', 'Request an inactive account', 201, {
        publicRoute: true,
        requestBody: jsonBody(
          object({ username: text, email: text, password: text }, [
            'username',
            'email',
            'password'
          ]),
          { username: 'Demo User', email: 'new@example.test', password: '' }
        )
      })
    },
    '/login': {
      post: operation('Accounts', 'Sign in and get a token', 200, {
        publicRoute: true,
        requestBody: jsonBody(login, { email: '', password: '' })
      })
    },
    '/logout': {
      post: operation('Accounts', 'Revoke this session', 204)
    },
    '/users': {
      get: operation('Accounts', 'List users (admin)')
    },
    '/users/{id}': {
      parameters: [id()],
      patch: operation('Accounts', 'Update or activate a user (admin)', 200, {
        requestBody: jsonBody(
          object({ username: text, email: text, active: flag }),
          { active: true }
        )
      }),
      delete: operation('Accounts', 'Delete a non-admin user (admin)', 204)
    },
    '/pages': {
      get: operation('Pages', 'List accessible pages', 200, {
        parameters: [
          query('limit', { ...integer, minimum: 1, maximum: 100 }, 20),
          query('offset', { ...integer, minimum: 0 }, 0)
        ]
      }),
      post: operation('Pages', 'Create a page', 201, {
        requestBody: jsonBody(title, { title: 'Demo board' })
      })
    },
    '/pages/{id}': {
      parameters: [id()],
      get: operation('Pages', 'Open a page and its block tree', 200, {
        responseSchema: object(
          {
            id: text,
            title: text,
            owner: text,
            published: integer,
            blocks: array({ type: 'object' }),
            permissions: object({ canEdit: flag, canManage: flag }, [
              'canEdit',
              'canManage'
            ])
          },
          ['id', 'title', 'owner', 'published', 'blocks', 'permissions']
        )
      }),
      patch: operation('Pages', 'Rename or publish a page (owner/admin)', 200, {
        requestBody: jsonBody(object({ title: text, published: flag }), {
          published: true
        })
      }),
      delete: operation('Pages', 'Delete a page (owner/admin)', 204)
    },
    '/published/{id}': {
      parameters: [id()],
      get: operation('Pages', 'Read a published page', 200, {
        publicRoute: true
      })
    },
    '/pages/{id}/shares': {
      parameters: [id()],
      get: operation('Pages', 'List existing page shares (owner/admin)', 200, {
        responseSchema: array(
          object(
            {
              id: text,
              email: text,
              username: text,
              role: { enum: ['editor', 'viewer'] }
            },
            ['id', 'email', 'username', 'role']
          )
        )
      })
    },
    '/pages/{id}/deleted-blocks': {
      parameters: [id()],
      get: operation(
        'Blocks',
        'List deleted root blocks within seven days (edit access)',
        200,
        {
          description:
            'A deleted subtree appears once at its root. Restoring also requires the original parent and a valid nesting depth.',
          responseSchema: array(
            object(
              {
                id: text,
                type: text,
                data: { type: 'object' },
                deletedAt: dateTime,
                restoreUntil: dateTime
              },
              ['id', 'type', 'data', 'deletedAt', 'restoreUntil']
            )
          )
        }
      )
    },
    '/pages/{id}/shares/{uid}': {
      parameters: [
        id(),
        {
          ...id('uid'),
          description:
            'User ID. PUT also accepts the exact email of an active account.'
        }
      ],
      put: operation('Pages', 'Share with an editor or viewer', 200, {
        requestBody: jsonBody(
          object({ role: { enum: ['editor', 'viewer'] } }, ['role']),
          { role: 'viewer' }
        )
      }),
      delete: operation('Pages', 'Remove a share', 204)
    },
    '/pages/{id}/blocks': {
      parameters: [id()],
      post: operation('Blocks', 'Create a block', 201, {
        description:
          'Use heading, text, post, checklist or toggle. Upload images through the images endpoint. Parent and after are optional block IDs.',
        requestBody: jsonBody(
          object(
            {
              type: {
                enum: ['heading', 'text', 'post', 'checklist', 'toggle']
              },
              data: { type: 'object' },
              ...position
            },
            ['type', 'data']
          ),
          { type: 'text', data: { text: 'Hello world' } }
        )
      })
    },
    '/blocks/{id}': {
      parameters: [id()],
      patch: operation('Blocks', 'Edit a block with its current version', 200, {
        requestBody: jsonBody(
          object({ version: integer, data: { type: 'object' } }, [
            'version',
            'data'
          ]),
          { version: 1, data: { text: 'Updated text' } }
        )
      }),
      delete: operation('Blocks', 'Soft-delete a block tree', 204, {
        requestBody: jsonBody(version, { version: 1 })
      })
    },
    '/blocks/{id}/move': {
      parameters: [id()],
      post: operation('Blocks', 'Move a block tree', 200, {
        requestBody: jsonBody(
          object({ version: integer, page: text, ...position }, ['version']),
          { version: 1, parent: null, after: null }
        )
      })
    },
    '/blocks/{id}/restore': {
      parameters: [id()],
      post: operation(
        'Blocks',
        'Restore a deleted block tree within seven days'
      )
    },
    '/blocks/{id}/history': {
      parameters: [id()],
      get: operation('Blocks', 'Read edit history with page permissions')
    },
    '/search': {
      get: operation('Blocks', 'Search accessible active blocks', 200, {
        parameters: [query('q', text, 'hello', true)]
      })
    },
    '/pages/{id}/images': {
      parameters: [id()],
      post: operation('Images', 'Upload a PNG, JPEG or WebP up to 5 MB', 201, {
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: object(
                {
                  image: { type: 'string', format: 'binary' },
                  alt: text,
                  caption: text,
                  parent: text,
                  after: text
                },
                ['image']
              )
            }
          }
        }
      })
    },
    '/pages/{id}/images/{bid}': {
      parameters: [id(), id('bid')],
      get: operation('Images', 'Read an image', 200, {
        description: 'The token can be omitted when the parent page is public.',
        security: [{ bearerAuth: [] }, {}]
      })
    }
  }
};

module.exports = { openapi };
