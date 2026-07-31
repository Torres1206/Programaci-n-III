import { Router } from 'express';
import { validateProduct } from '../services/productValidator.js';

export function createProductsRouter(productStore) {
  const router = Router();

  router.get('/', async (request, response, next) => {
    try {
      const products = await productStore.getAll({
        search: request.query.search,
        category: request.query.category,
      });
      response.json({ data: products, total: products.length });
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (request, response, next) => {
    try {
      const validation = validateProduct(request.body);
      if (!validation.isValid) {
        return response.status(422).json({
          error: 'Revisa los datos enviados.',
          details: validation.errors,
        });
      }

      const product = await productStore.create(validation.value);
      response.location(`/api/products/${product.id}`);
      return response.status(201).json({ data: product });
    } catch (error) {
      return next(error);
    }
  });

  router.put('/:id', async (request, response, next) => {
    try {
      const validation = validateProduct(request.body);
      if (!validation.isValid) {
        return response.status(422).json({
          error: 'Revisa los datos enviados.',
          details: validation.errors,
        });
      }

      const product = await productStore.update(request.params.id, validation.value);
      if (!product) {
        return response.status(404).json({ error: 'Producto no encontrado.' });
      }
      return response.json({ data: product });
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', async (request, response, next) => {
    try {
      const product = await productStore.delete(request.params.id);
      if (!product) {
        return response.status(404).json({ error: 'Producto no encontrado.' });
      }
      return response.json({ data: product });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (request, response, next) => {
    try {
      const product = await productStore.getById(request.params.id);
      if (!product) {
        return response.status(404).json({ error: 'Producto no encontrado.' });
      }
      return response.json({ data: product });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
