const state = {
  products: [],
  search: '',
  category: '',
  isSaving: false,
  editingProductId: null,
  deletingProductId: null,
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
  newProductButton: document.querySelector('#new-product-button'),
  productDialog: document.querySelector('#product-dialog'),
  productForm: document.querySelector('#product-form'),
  productSubmit: document.querySelector('#product-submit'),
  dialogClose: document.querySelector('#product-dialog-close'),
  dialogCancel: document.querySelector('#product-dialog-cancel'),
  categorySuggestions: document.querySelector('#category-suggestions'),
  dialogTitle: document.querySelector('#product-dialog-title'),
  dialogDescription: document.querySelector('#product-dialog-description'),
  deleteDialog: document.querySelector('#delete-dialog'),
  deleteProductName: document.querySelector('#delete-product-name'),
  deleteCancel: document.querySelector('#delete-cancel'),
  deleteConfirm: document.querySelector('#delete-confirm'),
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
  elements.categorySuggestions.innerHTML = categories
    .map((category) => `<option value="${escapeHtml(category)}"></option>`)
    .join('');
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
              <button class="action-button" type="button" data-action="edit" data-product-id="${escapeHtml(product.id)}" aria-label="Editar ${escapeHtml(product.name)}" title="Editar producto">✎</button>
              <button class="action-button action-button--danger" type="button" data-action="delete" data-product-id="${escapeHtml(product.id)}" aria-label="Eliminar ${escapeHtml(product.name)}" title="Eliminar producto">×</button>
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

function clearFieldErrors() {
  elements.productForm.querySelectorAll('[data-error-for]').forEach((element) => {
    element.textContent = '';
  });
  elements.productForm.querySelectorAll('[aria-invalid="true"]').forEach((element) => {
    element.removeAttribute('aria-invalid');
  });
}

function showFieldErrors(errors = {}) {
  clearFieldErrors();
  Object.entries(errors).forEach(([field, message]) => {
    const input = elements.productForm.elements.namedItem(field);
    const errorElement = elements.productForm.querySelector(`[data-error-for="${field}"]`);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (errorElement) errorElement.textContent = message;
  });
}

function openCreateDialog() {
  state.editingProductId = null;
  elements.productForm.reset();
  clearFieldErrors();
  elements.dialogTitle.textContent = 'Registrar producto';
  elements.dialogDescription.textContent = 'Completa la informacion para agregarlo al inventario.';
  elements.productSubmit.textContent = 'Guardar producto';
  elements.productDialog.showModal();
  requestAnimationFrame(() => elements.productForm.elements.name.focus());
}

function openEditDialog(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) {
    showToast('No fue posible encontrar el producto seleccionado.', 'error');
    return;
  }

  state.editingProductId = productId;
  elements.productForm.reset();
  clearFieldErrors();
  elements.productForm.elements.name.value = product.name;
  elements.productForm.elements.category.value = product.category;
  elements.productForm.elements.price.value = product.price;
  elements.productForm.elements.stock.value = product.stock;
  elements.dialogTitle.textContent = 'Editar producto';
  elements.dialogDescription.textContent = 'Actualiza los datos y guarda los cambios.';
  elements.productSubmit.textContent = 'Guardar cambios';
  elements.productDialog.showModal();
  requestAnimationFrame(() => elements.productForm.elements.name.focus());
}

function closeProductDialog() {
  if (!state.isSaving) elements.productDialog.close();
}

function openDeleteDialog(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) {
    showToast('No fue posible encontrar el producto seleccionado.', 'error');
    return;
  }

  state.deletingProductId = productId;
  elements.deleteProductName.textContent = product.name;
  elements.deleteDialog.showModal();
  requestAnimationFrame(() => elements.deleteCancel.focus());
}

function closeDeleteDialog() {
  if (!elements.deleteConfirm.disabled) {
    elements.deleteDialog.close();
    state.deletingProductId = null;
  }
}

async function deleteProduct() {
  if (!state.deletingProductId || elements.deleteConfirm.disabled) return;

  const productId = state.deletingProductId;
  elements.deleteConfirm.disabled = true;
  elements.deleteConfirm.textContent = 'Eliminando...';

  try {
    const response = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'No fue posible eliminar el producto.');

    state.products = state.products.filter((product) => product.id !== productId);
    elements.deleteDialog.close();
    state.deletingProductId = null;
    render();
    showToast('Producto eliminado correctamente.');
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    elements.deleteConfirm.disabled = false;
    elements.deleteConfirm.textContent = 'Si, eliminar';
  }
}

async function handleSaveProduct(event) {
  event.preventDefault();
  if (state.isSaving) return;

  clearFieldErrors();
  const formData = new FormData(elements.productForm);
  const productData = {
    name: formData.get('name'),
    category: formData.get('category'),
    price: formData.get('price'),
    stock: formData.get('stock'),
  };

  state.isSaving = true;
  elements.productSubmit.disabled = true;
  elements.productSubmit.textContent = 'Guardando...';

  try {
    const isEditing = Boolean(state.editingProductId);
    const endpoint = isEditing
      ? `/api/products/${encodeURIComponent(state.editingProductId)}`
      : '/api/products';
    const response = await fetch(endpoint, {
      method: isEditing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    const payload = await response.json();

    if (!response.ok) {
      if (payload.details) showFieldErrors(payload.details);
      throw new Error(payload.error || 'No fue posible registrar el producto.');
    }

    if (isEditing) {
      state.products = state.products.map((product) => (
        product.id === payload.data.id ? payload.data : product
      ));
    } else {
      state.products.push(payload.data);
    }
    state.products.sort((first, second) => first.name.localeCompare(second.name, 'es'));
    elements.productDialog.close();
    render();
    showToast(isEditing
      ? 'Producto actualizado correctamente.'
      : 'Producto registrado correctamente.');
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    state.isSaving = false;
    elements.productSubmit.disabled = false;
    elements.productSubmit.textContent = state.editingProductId
      ? 'Guardar cambios'
      : 'Guardar producto';
  }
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

elements.newProductButton.addEventListener('click', openCreateDialog);
elements.dialogClose.addEventListener('click', closeProductDialog);
elements.dialogCancel.addEventListener('click', closeProductDialog);
elements.productForm.addEventListener('submit', handleSaveProduct);
elements.tableBody.addEventListener('click', (event) => {
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  if (actionButton.dataset.action === 'edit') {
    openEditDialog(actionButton.dataset.productId);
  } else if (actionButton.dataset.action === 'delete') {
    openDeleteDialog(actionButton.dataset.productId);
  }
});
elements.productDialog.addEventListener('click', (event) => {
  if (event.target === elements.productDialog) closeProductDialog();
});
elements.deleteCancel.addEventListener('click', closeDeleteDialog);
elements.deleteConfirm.addEventListener('click', deleteProduct);
elements.deleteDialog.addEventListener('click', (event) => {
  if (event.target === elements.deleteDialog) closeDeleteDialog();
});

loadProducts();
