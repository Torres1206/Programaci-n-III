import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
export const defaultDataFile = path.resolve(currentDirectory, '../../data/products.json');

function normalize(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export class ProductStore {
  constructor(dataFile = defaultDataFile) {
    this.dataFile = dataFile;
  }

  async readProducts() {
    try {
      const content = await readFile(this.dataFile, 'utf8');
      const products = JSON.parse(content);
      return Array.isArray(products) ? products : [];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await this.writeProducts([]);
      return [];
    }
  }

  async writeProducts(products) {
    await mkdir(path.dirname(this.dataFile), { recursive: true });
    await writeFile(this.dataFile, `${JSON.stringify(products, null, 2)}\n`, 'utf8');
  }

  async getAll({ search = '', category = '' } = {}) {
    const products = await this.readProducts();
    const normalizedSearch = normalize(search);
    const normalizedCategory = normalize(category);

    return products
      .filter((product) => {
        const matchesSearch = !normalizedSearch
          || normalize(product.name).includes(normalizedSearch)
          || normalize(product.category).includes(normalizedSearch);
        const matchesCategory = !normalizedCategory
          || normalize(product.category) === normalizedCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((first, second) => first.name.localeCompare(second.name, 'es'));
  }

  async getById(id) {
    const products = await this.readProducts();
    return products.find((product) => product.id === id) ?? null;
  }

  async create(input) {
    const products = await this.readProducts();
    const timestamp = new Date().toISOString();
    const product = {
      id: `prd-${randomUUID()}`,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    products.push(product);
    await this.writeProducts(products);
    return product;
  }

  async update(id, input) {
    const products = await this.readProducts();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) return null;

    const updatedProduct = {
      ...products[index],
      ...input,
      id,
      updatedAt: new Date().toISOString(),
    };
    products[index] = updatedProduct;
    await this.writeProducts(products);
    return updatedProduct;
  }

  async delete(id) {
    const products = await this.readProducts();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) return null;

    const [deletedProduct] = products.splice(index, 1);
    await this.writeProducts(products);
    return deletedProduct;
  }
}
