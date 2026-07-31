const state = {
  products: [],
  search: '',
  category: '',
};

const elements = {
  connection: document.querySelector('#connection-status'),
  productsMetric: document.querySelector('#metric-products'),
  stockMetric: document.querySelector('#metric-stock'),
  valueMetric: document.querySelector('#metric-value'),
  search: document.querySelector('#search-input'),
  category: document.querySelector('#category-filter'),
  tableBody: document.querySelector('#products-table-body'),
  resultsSummary: document.querySelector('#results-summary'),
  toastRegion: document.querySelector('#toast-region'),
};

const currencyFormatter = new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency: 'DOP',
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('es-DO');

function normalize(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character]);
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function getStatus(stock) {
  if (stock === 0) return { label: 'Agotado', className: 'status-badge--empty' };
  if (stock <= 5) return { label: 'Stock bajo', className: 'status-badge--low' };
  return { label: 'En stock', className: 'status-badge--available' };
}

function getVisibleProducts() {
  const search = normalize(state.search);
  const category = normalize(state.category);

  return state.products.filter((product) => {
    const matchesSearch = !search
      || normalize(product.name).includes(search)
      || normalize(product.category).includes(search);
    const matchesCategory = !category || normalize(product.category) === category;
    return matchesSearch && matchesCategory;
  });
}

function renderMetrics() {
  const totalStock = state.products.reduce((sum, product) => sum + product.stock, 0);
  const inventoryValue = state.products.reduce(
    (sum, product) => sum + (product.price * product.stock),
    0,
  );

  elements.productsMetric.textContent = numberFormatter.format(state.products.length);
  elements.stockMetric.textContent = numberFormatter.format(totalStock);
  elements.valueMetric.textContent = currencyFormatter.format(inventoryValue);
}

function renderCategories() {
  const selectedCategory = state.category;
  const categories = [...new Set(state.products.map((product) => product.category))]
    .sort((first, second) => first.localeCompare(second, 'es'));

  elements.category.innerHTML = [
    '<option value="">Todas las categorias</option>',
    ...categories.map((category) => (
      `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`
    )),
  ].join('');
  elements.category.value = selectedCategory;
}

function renderProducts() {
  const products = getVisibleProducts();

  if (products.length === 0) {
    elements.tableBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">
          <div class="empty-state">
            <span aria-hidden="true">⌕</span>
            <strong>No encontramos productos</strong>
            <p>Prueba con otro nombre o cambia la categoria seleccionada.</p>
          </div>
        </td>
      </tr>`;
  } else {
    elements.tableBody.innerHTML = products.map((product) => {
      const status = getStatus(product.stock);
      return `
        <tr>
          <td>
            <div class="product-cell">
              <span class="product-symbol" aria-hidden="true">${escapeHtml(getInitials(product.name))}</span>
              <span class="product-name">${escapeHtml(product.name)}</span>
            </div>
          </td>
          <td>${escapeHtml(product.category)}</td>
          <td class="money">${currencyFormatter.format(product.price)}</td>
          <td class="stock-number">${numberFormatter.format(product.stock)}</td>
          <td><span class="status-badge ${status.className}">${status.label}</span></td>
          <td>
            <div class="row-actions">
              <button class="action-button" type="button" aria-label="Editar ${escapeHtml(product.name)}" title="Edicion disponible en la proxima mejora" disabled>✎</button>
              <button class="action-button action-button--danger" type="button" aria-label="Eliminar ${escapeHtml(product.name)}" title="Eliminacion disponible en la proxima mejora" disabled>×</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  elements.resultsSummary.textContent = products.length === state.products.length
    ? `${products.length} producto${products.length === 1 ? '' : 's'} registrado${products.length === 1 ? '' : 's'}`
    : `Mostrando ${products.length} de ${state.products.length} productos`;
}

function render() {
  renderMetrics();
  renderCategories();
  renderProducts();
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast${type === 'error' ? ' toast--error' : ''}`;
  toast.textContent = message;
  elements.toastRegion.append(toast);
  setTimeout(() => toast.remove(), 3500);
}

async function loadProducts() {
  elements.tableBody.innerHTML = '<tr><td class="loading-cell" colspan="6">Cargando productos...</td></tr>';

  try {
    const response = await fetch('/api/products');
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'No fue posible cargar el inventario.');

    state.products = payload.data;
    elements.connection.classList.add('is-online');
    elements.connection.innerHTML = '<span class="connection-dot" aria-hidden="true"></span>Sistema disponible';
    render();
  } catch (error) {
    elements.connection.classList.add('is-offline');
    elements.connection.innerHTML = '<span class="connection-dot" aria-hidden="true"></span>Sin conexion';
    showToast(error.message, 'error');
  }
}

let searchTimer;
elements.search.addEventListener('input', (event) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = event.target.value;
    renderProducts();
  }, 180);
});

elements.category.addEventListener('change', (event) => {
  state.category = event.target.value;
  renderProducts();
});

loadProducts();
