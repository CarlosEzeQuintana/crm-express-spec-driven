let selectedCustomerId = null;

document.addEventListener('DOMContentLoaded', init);

function init() {
  document.getElementById('customerForm').addEventListener('submit', handleCustomerSubmit);
  document.getElementById('btnClearCustomer').addEventListener('click', clearCustomerForm);
  document.getElementById('btnDeleteCustomer').addEventListener('click', handleDeleteCustomer);
  document.getElementById('btnRefreshCustomers').addEventListener('click', loadCustomers);
  document.getElementById('btnExportCsv').addEventListener('click', handleExportCustomers);
  document.getElementById('customerFiltersForm').addEventListener('submit', handleFilterSubmit);
  document.getElementById('btnClearFilters').addEventListener('click', clearCustomerFilters);
  document.getElementById('interactionForm').addEventListener('submit', handleInteractionSubmit);

  document.getElementById('txtInteractionDate').value = todayISO();
  loadCustomers();
}

// --- API ---

async function apiFetch(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body.message) message = body.message;
    } catch (_) { /* ignore */ }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

function getCustomers(filters = new URLSearchParams()) {
  const qs = filters.toString();
  const url = qs ? `${API_BASE}/customers?${qs}` : `${API_BASE}/customers`;
  return apiFetch(url);
}

function createCustomer(data) {
  return apiFetch(`${API_BASE}/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

function updateCustomer(id, data) {
  return apiFetch(`${API_BASE}/customers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

function deleteCustomer(id) {
  return apiFetch(`${API_BASE}/customers/${id}`, { method: 'DELETE' });
}

function getInteractions(customerId) {
  return apiFetch(`${API_BASE}/customers/${customerId}/interactions`);
}

function createInteraction(customerId, data) {
  return apiFetch(`${API_BASE}/customers/${customerId}/interactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// --- Customers UI ---

function buildCustomerFilterParams() {
  const params = new URLSearchParams();
  const name = document.getElementById('txtFilterName').value.trim();
  const minSalary = document.getElementById('txtFilterMinSalary').value;
  const maxSalary = document.getElementById('txtFilterMaxSalary').value;

  if (name) params.set('name', name);
  if (minSalary !== '' && maxSalary !== '') {
    params.set('minSalary', minSalary);
    params.set('maxSalary', maxSalary);
  }
  return params;
}

function handleFilterSubmit(e) {
  e.preventDefault();
  loadCustomers();
}

function clearCustomerFilters() {
  document.getElementById('txtFilterName').value = '';
  document.getElementById('txtFilterMinSalary').value = '';
  document.getElementById('txtFilterMaxSalary').value = '';
  loadCustomers();
}

function localDateISO() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildExportUrl() {
  const params = buildCustomerFilterParams();
  params.set('exportDate', localDateISO());
  return `${API_BASE}/customers/export?${params.toString()}`;
}

function buildExportFilename() {
  return `customers-${localDateISO()}.csv`;
}

async function exportCustomersCsv() {
  const response = await fetch(buildExportUrl());
  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body.message) message = body.message;
    } catch (_) { /* CSV error body */ }
    throw new Error(message);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const filename = buildExportFilename();
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function handleExportCustomers() {
  hideAlert('customerAlert');
  try {
    await exportCustomersCsv();
  } catch (err) {
    showAlert('customerAlert', err.message, 'danger');
  }
}

async function loadCustomers() {
  const loading = document.getElementById('customersLoading');
  const empty = document.getElementById('customersEmpty');
  const tbody = document.getElementById('customersBody');

  loading.classList.remove('d-none');
  empty.classList.add('d-none');
  tbody.innerHTML = '';
  hideAlert('customerAlert');

  try {
    const customers = await getCustomers(buildCustomerFilterParams());
    loading.classList.add('d-none');

    if (customers.length === 0) {
      empty.classList.remove('d-none');
      return;
    }

    customers.forEach((customer) => {
      const tr = document.createElement('tr');
      tr.className = 'customer-row';
      tr.dataset.id = customer.id;
      if (Number(customer.id) === Number(selectedCustomerId)) {
        tr.classList.add('selected');
      }

      tr.innerHTML = `
        <td>${escapeHtml(customer.id)}</td>
        <td>${escapeHtml(customer.name)}</td>
        <td>${escapeHtml(customer.address)}</td>
        <td>${escapeHtml(formatSalary(customer.salary))}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-primary btn-select" data-id="${customer.id}">Ver</button>
          <button type="button" class="btn btn-sm btn-outline-secondary btn-edit" data-id="${customer.id}">Editar</button>
          <button type="button" class="btn btn-sm btn-outline-danger btn-delete-row" data-id="${customer.id}">Eliminar</button>
        </td>`;

      tr.querySelector('.btn-select').addEventListener('click', () => selectCustomer(customer));
      tr.querySelector('.btn-edit').addEventListener('click', () => editCustomer(customer));
      tr.querySelector('.btn-delete-row').addEventListener('click', () => confirmDeleteCustomer(customer));

      tbody.appendChild(tr);
    });
  } catch (err) {
    loading.classList.add('d-none');
    showAlert('customerAlert', err.message, 'danger');
  }
}

function editCustomer(customer) {
  document.getElementById('txtId').value = customer.id;
  document.getElementById('txtName').value = customer.name;
  document.getElementById('txtAddress').value = customer.address;
  document.getElementById('txtSalary').value = customer.salary;
  setCustomerFormMode('edit');
  selectCustomer(customer);
}

async function handleCustomerSubmit(e) {
  e.preventDefault();
  hideAlert('customerAlert');

  const id = document.getElementById('txtId').value;
  const name = document.getElementById('txtName').value.trim();
  const address = document.getElementById('txtAddress').value.trim();
  const salary = parseFloat(document.getElementById('txtSalary').value);

  if (!name || !address || Number.isNaN(salary)) {
    showAlert('customerAlert', 'Completá nombre, dirección y salario.', 'warning');
    return;
  }

  const payload = { name, address, salary };

  try {
    if (id) {
      await updateCustomer(id, payload);
      showAlert('customerAlert', 'Customer actualizado.', 'success');
      await loadCustomers();
      if (selectedCustomerId) {
        await loadInteractions(selectedCustomerId);
      }
    } else {
      const created = await createCustomer(payload);
      showAlert('customerAlert', 'Customer creado.', 'success');
      await loadCustomers();
      await selectCustomer(created);
    }
  } catch (err) {
    showAlert('customerAlert', err.message, 'danger');
  }
}

async function handleDeleteCustomer() {
  const id = document.getElementById('txtId').value;
  if (!id) return;
  await confirmDeleteCustomer({ id, name: document.getElementById('txtName').value });
}

async function confirmDeleteCustomer(customer) {
  if (!confirm(`¿Eliminar a "${customer.name}" (ID ${customer.id})? Se borrarán sus interactions.`)) {
    return;
  }

  hideAlert('customerAlert');

  try {
    await deleteCustomer(customer.id);
    if (Number(selectedCustomerId) === Number(customer.id)) {
      selectedCustomerId = null;
      resetInteractionsPanel();
    }
    clearCustomerForm();
    showAlert('customerAlert', 'Customer eliminado.', 'success');
    await loadCustomers();
  } catch (err) {
    showAlert('customerAlert', err.message, 'danger');
  }
}

function clearCustomerForm() {
  document.getElementById('customerForm').reset();
  document.getElementById('txtId').value = '';
  setCustomerFormMode('create');
  hideAlert('customerAlert');
}

function setCustomerFormMode(mode) {
  const isEdit = mode === 'edit';
  document.getElementById('customerFormTitle').textContent = isEdit ? 'Editar customer' : 'Nuevo customer';
  document.getElementById('customerFormMode').textContent = isEdit ? 'Edición' : 'Alta';
  document.getElementById('customerFormMode').className = isEdit ? 'badge text-bg-warning' : 'badge text-bg-success';
  document.getElementById('btnDeleteCustomer').classList.toggle('d-none', !isEdit);
}

// --- Interactions UI ---

async function selectCustomer(customer) {
  selectedCustomerId = customer.id;

  document.querySelectorAll('.customer-row').forEach((row) => {
    row.classList.toggle('selected', Number(row.dataset.id) === Number(customer.id));
  });

  const panel = document.getElementById('interactionsPanel');
  panel.classList.add('has-selection');
  document.getElementById('selectedCustomerLabel').textContent =
    `Customer: ${customer.name} (ID ${customer.id})`;

  await loadInteractions(customer.id);
}

function resetInteractionsPanel() {
  selectedCustomerId = null;
  document.getElementById('interactionsPanel').classList.remove('has-selection');
  document.getElementById('selectedCustomerLabel').textContent = 'Seleccioná un customer de la tabla';
  document.getElementById('interactionsList').innerHTML = '';
  document.getElementById('interactionsEmpty').classList.add('d-none');
  document.getElementById('interactionsLoading').classList.add('d-none');
  hideAlert('interactionAlert');
  document.getElementById('interactionForm').reset();
  document.getElementById('txtInteractionDate').value = todayISO();
}

async function loadInteractions(customerId) {
  const loading = document.getElementById('interactionsLoading');
  const empty = document.getElementById('interactionsEmpty');
  const list = document.getElementById('interactionsList');

  loading.classList.remove('d-none');
  empty.classList.add('d-none');
  list.innerHTML = '';
  hideAlert('interactionAlert');

  try {
    const interactions = await getInteractions(customerId);
    loading.classList.add('d-none');

    if (interactions.length === 0) {
      empty.classList.remove('d-none');
      return;
    }

    interactions.forEach((interaction) => {
      const li = document.createElement('li');
      li.className = 'list-group-item';
      li.innerHTML = `
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <p class="mb-1">${escapeHtml(interaction.description)}</p>
            <small class="text-muted">${escapeHtml(formatDate(interaction.interaction_date))}</small>
          </div>
          <span class="badge text-bg-secondary">#${escapeHtml(interaction.id)}</span>
        </div>`;
      list.appendChild(li);
    });
  } catch (err) {
    loading.classList.add('d-none');
    showAlert('interactionAlert', err.message, 'danger');
  }
}

async function handleInteractionSubmit(e) {
  e.preventDefault();

  if (!selectedCustomerId) {
    showAlert('interactionAlert', 'Seleccioná un customer primero.', 'warning');
    return;
  }

  const description = document.getElementById('txtDescription').value.trim();
  const interactionDate = document.getElementById('txtInteractionDate').value;

  if (!description || !interactionDate) {
    showAlert('interactionAlert', 'Completá descripción y fecha.', 'warning');
    return;
  }

  hideAlert('interactionAlert');

  try {
    await createInteraction(selectedCustomerId, { description, interactionDate });
    document.getElementById('txtDescription').value = '';
    document.getElementById('txtInteractionDate').value = todayISO();
    showAlert('interactionAlert', 'Interaction agregada.', 'success');
    await loadInteractions(selectedCustomerId);
  } catch (err) {
    showAlert('interactionAlert', err.message, 'danger');
  }
}

// --- Helpers ---

function showAlert(elementId, message, type) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  const margin = elementId === 'interactionAlert' ? 'mt-2' : 'mt-3';
  el.className = `alert ${margin} alert-${type}`;
  el.classList.remove('d-none');
}

function hideAlert(elementId) {
  const el = document.getElementById(elementId);
  el.classList.add('d-none');
  el.textContent = '';
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSalary(value) {
  return Number(value).toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
