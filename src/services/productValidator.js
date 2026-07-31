const limits = {
  name: { min: 3, max: 80 },
  category: { min: 2, max: 40 },
  price: { min: 0.01, max: 10_000_000 },
  stock: { min: 0, max: 1_000_000 },
};

export function validateProduct(input = {}) {
  const value = {
    name: String(input.name ?? '').trim().replace(/\s+/g, ' '),
    category: String(input.category ?? '').trim().replace(/\s+/g, ' '),
    price: Number(input.price),
    stock: Number(input.stock),
  };
  const errors = {};

  if (value.name.length < limits.name.min || value.name.length > limits.name.max) {
    errors.name = `El nombre debe tener entre ${limits.name.min} y ${limits.name.max} caracteres.`;
  }

  if (value.category.length < limits.category.min || value.category.length > limits.category.max) {
    errors.category = `La categoria debe tener entre ${limits.category.min} y ${limits.category.max} caracteres.`;
  }

  if (!Number.isFinite(value.price)
    || value.price < limits.price.min
    || value.price > limits.price.max) {
    errors.price = 'El precio debe ser mayor que cero y no superar RD$ 10,000,000.';
  } else {
    value.price = Math.round(value.price * 100) / 100;
  }

  if (!Number.isInteger(value.stock)
    || value.stock < limits.stock.min
    || value.stock > limits.stock.max) {
    errors.stock = 'El stock debe ser un numero entero entre 0 y 1,000,000.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    value,
    errors,
  };
}

