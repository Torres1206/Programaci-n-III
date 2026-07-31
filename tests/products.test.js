import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { validateProduct } from '../src/services/productValidator.js';

async function startTestServer(dataFile) {
  const server = createApp({ dataFile }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    }),
  };
}

test('el validador rechaza datos incompletos y normaliza datos validos', () => {
  const invalid = validateProduct({ name: 'A', category: '', price: 0, stock: 1.5 });
  assert.equal(invalid.isValid, false);
  assert.deepEqual(Object.keys(invalid.errors).sort(), ['category', 'name', 'price', 'stock']);

  const valid = validateProduct({
    name: '  Laptop   profesional  ',
    category: ' Equipos ',
    price: '45999.999',
    stock: '3',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.value, {
    name: 'Laptop profesional',
    category: 'Equipos',
    price: 46000,
    stock: 3,
  });
});

test('la API ejecuta el ciclo CRUD completo', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'inventario-flow-'));
  const dataFile = path.join(directory, 'products.json');
  await writeFile(dataFile, '[]\n', 'utf8');
  const testServer = await startTestServer(dataFile);

  try {
    const invalidResponse = await fetch(`${testServer.baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', category: '', price: -2, stock: -1 }),
    });
    assert.equal(invalidResponse.status, 422);

    const createResponse = await fetch(`${testServer.baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Laptop profesional',
        category: 'Equipos',
        price: 45000,
        stock: 7,
      }),
    });
    assert.equal(createResponse.status, 201);
    const createdProduct = (await createResponse.json()).data;
    assert.match(createdProduct.id, /^prd-/);

    const listResponse = await fetch(`${testServer.baseUrl}/api/products`);
    const listPayload = await listResponse.json();
    assert.equal(listResponse.status, 200);
    assert.equal(listPayload.total, 1);

    const updateResponse = await fetch(`${testServer.baseUrl}/api/products/${createdProduct.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Laptop profesional',
        category: 'Equipos',
        price: 43900,
        stock: 4,
      }),
    });
    const updatedProduct = (await updateResponse.json()).data;
    assert.equal(updateResponse.status, 200);
    assert.equal(updatedProduct.stock, 4);
    assert.equal(updatedProduct.price, 43900);

    const deleteResponse = await fetch(`${testServer.baseUrl}/api/products/${createdProduct.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleteResponse.status, 200);

    const missingResponse = await fetch(`${testServer.baseUrl}/api/products/${createdProduct.id}`);
    assert.equal(missingResponse.status, 404);
  } finally {
    await testServer.close();
    await rm(directory, { recursive: true, force: true });
  }
});

