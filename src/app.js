import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, '../public');

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use(express.static(publicDirectory));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok', service: 'inventario-flow' });
  });

  app.use('/api', (_request, response) => {
    response.status(404).json({ error: 'Ruta no encontrada.' });
  });

  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Ocurrio un error inesperado.' });
  });

  return app;
}

