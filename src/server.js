const http = require('http');
const { route } = require('./router');
const { HttpError, sendError } = require('./utils');

// Порт из переменной окружения, по умолчанию 3000
const PORT = process.env.PORT || 3000;

function logRequestWhenFinished(req, res) {
  const startTime = Date.now();
  // Событие finish срабатывает, когда ответ уже отправлен, поэтому статус известен
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });
}

function handleError(res, error) {
  // Ожидаемые ошибки (400, 404, 405) отправляем как есть
  if (error instanceof HttpError) {
    sendError(res, error);
    return;
  }
  // Неожиданные: подробности только в консоль сервера, клиенту общее сообщение
  console.error(error);
  sendError(res, new HttpError(500, 'Internal server error'));
}

// Каждый запрос: включаем лог, передаём роутеру, любую ошибку ловим здесь
const server = http.createServer(async (req, res) => {
  logRequestWhenFinished(req, res);
  try {
    await route(req, res);
  } catch (error) {
    handleError(res, error);
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
