// Ошибка с HTTP-статусом: её ловит server.js и превращает в ответ клиенту
class HttpError extends Error {
  constructor(status, message, { details, headers } = {}) {
    super(message);
    this.status = status;
    this.details = details;
    this.headers = headers;
  }
}

// Единая отправка JSON: всегда ставит Content-Type, тело необязательно (для 204)
function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  });
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

// Формат ошибки из задания; details есть только у ошибок валидации
function sendError(res, error) {
  const body = { error: { status: error.status, message: error.message } };
  if (error.details) {
    body.error.details = error.details;
  }
  sendJson(res, error.status, body, error.headers);
}

async function parseBody(req) {
  req.setEncoding('utf8');

  // Тело приходит потоком (stream) по кускам, склеиваем их в одну строку
  let rawBody = '';
  for await (const chunk of req) {
    rawBody += chunk;
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }

  // JSON.parse принимает и массивы, и null, а нам нужен именно объект
  const isObject = typeof body === 'object' && body !== null && !Array.isArray(body);
  if (!isObject) {
    throw new HttpError(400, 'Body must be a JSON object');
  }
  return body;
}

module.exports = { HttpError, sendJson, sendError, parseBody };
