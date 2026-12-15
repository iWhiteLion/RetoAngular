/**
 * Backend local que replica el contrato de la API de productos financieros
 * descrita en el enunciado (la API original ya no responde).
 *
 * Uso: npm run mock  ->  http://localhost:3002/bp/products
 */
const http = require('node:http');
const { URL } = require('node:url');
const seed = require('./products.json');

const PORT = Number(process.env.PORT) || 3002;
const BASE_PATH = '/bp/products';

/** Productos en memoria: { ...product, authorId? } */
let products = seed.map((product) => ({ ...product }));

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, authorId',
};

function send(res, status, body) {
  const isText = typeof body === 'string';
  res.writeHead(status, {
    ...CORS_HEADERS,
    'Content-Type': isText ? 'text/plain; charset=utf-8' : 'application/json',
  });
  res.end(isText ? body : JSON.stringify(body));
}

function toResponse({ authorId, ...product }) {
  return {
    ...product,
    date_release: `${product.date_release}T00:00:00.000+00:00`,
    date_revision: `${product.date_revision}T00:00:00.000+00:00`,
  };
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve(null);
      }
    });
  });
}

function validate(product) {
  const errors = {};
  const required = ['id', 'name', 'description', 'logo', 'date_release', 'date_revision'];
  for (const field of required) {
    if (product[field] === undefined || product[field] === null || product[field] === '') {
      errors[field] = 'no debe ser nulo';
    }
  }
  return errors;
}

function normalizeDate(value) {
  return String(value).slice(0, 10);
}

function canModify(product, authorId) {
  return !product.authorId || product.authorId === authorId;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return send(res, 204, '');
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === `${BASE_PATH}/verification` && req.method === 'GET') {
    const id = url.searchParams.get('id');
    return send(res, 200, products.some((product) => product.id === id));
  }

  if (url.pathname !== BASE_PATH) {
    return send(res, 404, 'Not found');
  }

  const authorId = req.headers['authorid'];
  if (!authorId) {
    return send(res, 400, "Header 'authorId' is missing");
  }

  switch (req.method) {
    case 'GET':
      return send(res, 200, products.map(toResponse));

    case 'POST':
    case 'PUT': {
      const body = await readBody(req);
      if (!body) {
        return send(res, 400, 'Invalid JSON body');
      }
      const errors = validate(body);
      if (Object.keys(errors).length) {
        return send(res, 206, errors);
      }
      const product = {
        id: body.id,
        name: body.name,
        description: body.description,
        logo: body.logo,
        date_release: normalizeDate(body.date_release),
        date_revision: normalizeDate(body.date_revision),
      };
      const index = products.findIndex((item) => item.id === product.id);

      if (req.method === 'POST') {
        if (index !== -1) {
          return send(res, 400, 'Product id already exists');
        }
        products.push({ ...product, authorId });
        return send(res, 200, toResponse(product));
      }

      if (index === -1) {
        return send(res, 404, 'Not product found with that id');
      }
      if (!canModify(products[index], authorId)) {
        return send(res, 401, 'You must be the owner');
      }
      products[index] = { ...product, authorId: products[index].authorId };
      return send(res, 200, toResponse(product));
    }

    case 'DELETE': {
      const id = url.searchParams.get('id');
      const product = products.find((item) => item.id === id);
      if (!product) {
        return send(res, 404, 'Not product found with that id');
      }
      if (!canModify(product, authorId)) {
        return send(res, 401, 'You must be the owner');
      }
      products = products.filter((item) => item.id !== id);
      return send(res, 200, 'Product successfully removed');
    }

    default:
      return send(res, 405, 'Method not allowed');
  }
});

server.listen(PORT, () => {
  console.log(`Mock API escuchando en http://localhost:${PORT}${BASE_PATH}`);
});
