const { HttpError } = require('./utils');

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';
const isNumberFromZero = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isBoolean = (value) => typeof value === 'boolean';

// Правила для каждого поля товара: как проверить и какое сообщение показать
const rules = {
  name: { isValid: isNonEmptyString, message: 'name must be a non-empty string' },
  category: { isValid: isNonEmptyString, message: 'category must be a non-empty string' },
  price: { isValid: isNumberFromZero, message: 'price must be a number >= 0' },
  inStock: { isValid: isBoolean, message: 'inStock must be a boolean' },
};

// requireAll = true для POST и PUT (все поля обязательны), false для PATCH.
// Возвращает только известные поля, поэтому id, createdAt и лишние поля клиента игнорируются.
function validateProduct(body, { requireAll }) {
  const errors = [];
  const product = {};

  for (const [field, rule] of Object.entries(rules)) {
    const value = body[field];

    if (value === undefined) {
      if (requireAll) {
        errors.push(`${field} is required`);
      }
    } else if (rule.isValid(value)) {
      product[field] = value;
    } else {
      errors.push(rule.message);
    }
  }

  // Ошибки копим в массив и бросаем один раз, чтобы клиент увидел все сразу
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', { details: errors });
  }
  return product;
}

module.exports = { validateProduct };
