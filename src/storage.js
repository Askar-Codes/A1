const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDir, 'products.json');

async function readAll() {
  try {
    const text = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(text);
  } catch (error) {
    // Любая ошибка, кроме "файла нет", это настоящая проблема, пусть дойдёт до 500
    if (error.code !== 'ENOENT') {
      throw error;
    }
    // Файла нет: создаём его с пустым списком
    await writeAll([]);
    return [];
  }
}

async function writeAll(products) {
  // Создаём папку data, если её ещё нет
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(products, null, 2));
}

module.exports = { readAll, writeAll };
