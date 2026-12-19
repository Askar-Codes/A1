const crypto = require('crypto');
const storage = require('./storage');
const { validateProduct } = require('./validate');
const { HttpError, sendJson, parseBody } = require('./utils');

const COLLECTION_PATH = '/api/products';

function findProductOrFail(products, id) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw new HttpError(404, 'Product not found');
  }
  return product;
}

// GET /
function getInfo({ res }) {
  sendJson(res, 200, {
    fullName: 'Balakhazy Askar',
    group: 'SE-2532',
    variant: 4,
    resource: 'Products',
    endpoints: [
      'GET /',
      'GET /api/products',
      'GET /api/products/:id',
      'POST /api/products',
      'PUT /api/products/:id',
      'PATCH /api/products/:id',
      'DELETE /api/products/:id',
    ],
  });
}

// GET /api/products и GET /api/products?category=...
async function listProducts({ res, searchParams }) {
  let products = await storage.readAll();

  // Фильтр без учёта регистра; без параметра возвращаем все записи
  const category = searchParams.get('category');
  if (category !== null) {
    products = products.filter(
      (product) => product.category.toLowerCase() === category.toLowerCase()
    );
  }

  sendJson(res, 200, { count: products.length, data: products });
}

// GET /api/products/:id
async function getProduct({ res, id }) {
  const products = await storage.readAll();
  const product = findProductOrFail(products, id);
  sendJson(res, 200, { data: product });
}

// POST /api/products
async function createProduct({ req, res }) {
  const body = await parseBody(req);
  const fields = validateProduct(body, { requireAll: true });

  // id и даты задаёт только сервер
  const now = new Date().toISOString();
  const product = { id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now };

  const products = await storage.readAll();
  products.push(product);
  await storage.writeAll(products);

  sendJson(res, 201, { data: product }, { Location: `${COLLECTION_PATH}/${product.id}` });
}

// PUT /api/products/:id (полная замена)
async function replaceProduct({ req, res, id }) {
  const products = await storage.readAll();
  // Сначала проверяем, что запись есть (404), и только потом тело (400)
  const oldProduct = findProductOrFail(products, id);

  const body = await parseBody(req);
  const fields = validateProduct(body, { requireAll: true });

  // id и createdAt остаются старыми, обновляется только updatedAt
  const newProduct = {
    id: oldProduct.id,
    ...fields,
    createdAt: oldProduct.createdAt,
    updatedAt: new Date().toISOString(),
  };
  products[products.indexOf(oldProduct)] = newProduct;
  await storage.writeAll(products);

  sendJson(res, 200, { data: newProduct });
}

// PATCH /api/products/:id (частичное обновление)
async function updateProduct({ req, res, id }) {
  const products = await storage.readAll();
  // Так же, как в PUT: сначала 404, потом 400
  const oldProduct = findProductOrFail(products, id);

  const body = await parseBody(req);
  const fields = validateProduct(body, { requireAll: false });

  // Поверх старой записи кладём только присланные поля
  const newProduct = { ...oldProduct, ...fields, updatedAt: new Date().toISOString() };
  products[products.indexOf(oldProduct)] = newProduct;
  await storage.writeAll(products);

  sendJson(res, 200, { data: newProduct });
}

// DELETE /api/products/:id
async function deleteProduct({ res, id }) {
  const products = await storage.readAll();
  const product = findProductOrFail(products, id);

  await storage.writeAll(products.filter((item) => item !== product));

  // 204: успех без тела ответа
  sendJson(res, 204);
}

module.exports = {
  COLLECTION_PATH,
  getInfo,
  listProducts,
  getProduct,
  createProduct,
  replaceProduct,
  updateProduct,
  deleteProduct,
};
