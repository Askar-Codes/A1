const handlers = require('./handlers');
const { HttpError } = require('./utils');

// Для каждого пути: какой метод вызывает какой обработчик
const infoRoute = { GET: handlers.getInfo };

const collectionRoute = {
  GET: handlers.listProducts,
  POST: handlers.createProduct,
};

const itemRoute = {
  GET: handlers.getProduct,
  PUT: handlers.replaceProduct,
  PATCH: handlers.updateProduct,
  DELETE: handlers.deleteProduct,
};

// Возвращает таблицу методов для пути и параметр :id (если он есть)
function matchPath(pathname) {
  if (pathname === '/') {
    return { methods: infoRoute };
  }
  if (pathname === handlers.COLLECTION_PATH) {
    return { methods: collectionRoute };
  }

  // Путь вида /api/products/<id>: всё после префикса и есть id
  const prefix = `${handlers.COLLECTION_PATH}/`;
  const id = pathname.slice(prefix.length);
  if (pathname.startsWith(prefix) && id !== '' && !id.includes('/')) {
    return { methods: itemRoute, id };
  }
  return null;
}

async function route(req, res) {
  // URL разбираем через класс URL: отдельно путь и query-параметры
  const url = new URL(req.url, `http://${req.headers.host}`);

  // 404: такого пути нет
  const match = matchPath(url.pathname);
  if (!match) {
    throw new HttpError(404, 'Route not found');
  }

  // 405: путь есть, но метод не подходит; в Allow перечисляем разрешённые
  const handler = match.methods[req.method];
  if (!handler) {
    const allowedMethods = Object.keys(match.methods).join(', ');
    throw new HttpError(405, 'Method not allowed', { headers: { Allow: allowedMethods } });
  }

  await handler({ req, res, id: match.id, searchParams: url.searchParams });
}

module.exports = { route };
