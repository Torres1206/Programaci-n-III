import { Router } from 'express';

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

