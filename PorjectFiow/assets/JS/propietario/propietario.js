import { generateId } from '../utils/ids.js';
import { db } from '../data/mock_db.js';

const user = JSON.parse(localStorage.getItem('currentUser'));

if (!user || user.role !== 'propietario') {
  window.location.href = '../index.html';
}

const businessList = document.getElementById('businessList');
const form = document.getElementById('businessForm');
const logoutBtn = document.getElementById('logoutBtn');

// Obtener negocios
function getBusinesses() {
  return JSON.parse(localStorage.getItem('businesses')) || [];
}

// Guardar negocios
function saveBusinesses(data) {
  localStorage.setItem('businesses', JSON.stringify(data));
}

// Generar código de 4 dígitos
function generateCode() {
  return Math.floor(1000 + Math.random() * 9000);
}

// Renderizar negocios
function renderBusinesses() {
  businessList.innerHTML = '';

  const businesses = getBusinesses()
    .filter(b => b.ownerId === user.id);

  if (businesses.length === 0) {
    businessList.innerHTML = `<p class="text-muted">No tienes negocios aún.</p>`;
    return;
  }

  businesses.forEach(business => {
    businessList.innerHTML += `
      <div class="col-md-4">
        <div class="card shadow-sm">
          <div class="card-body">
            <h5>${business.name}</h5>
            <p class="mb-1"><strong>Código:</strong> ${business.code}</p>
            <small class="text-muted">ID: ${business.id}</small>
          </div>
        </div>
      </div>
    `;
  });
}

// Crear negocio
form.onsubmit = (e) => {
  e.preventDefault();

  const name = form.elements[0].value;
  const businesses = getBusinesses();

  const newBusiness = {
    id: generateId('biz'),
    name,
    ownerId: user.id,
    code: generateCode()
  };

  businesses.push(newBusiness);
  saveBusinesses(businesses);

  form.reset();
  renderBusinesses();
};

// Logout
logoutBtn.onclick = () => {
  localStorage.removeItem('currentUser');
  window.location.href = '../index.html';
};

renderBusinesses();

// --- DEUDAS ---
const businessSelect = document.getElementById('businessSelect');
const clientList = document.getElementById('clientList');

function getClientBusinesses() {
  return JSON.parse(localStorage.getItem('clientBusinesses')) || [];
}

function getUsers() {
  return JSON.parse(localStorage.getItem('users')) || [];
}

function getDebts() {
  return JSON.parse(localStorage.getItem('debts')) || [];
}

function saveDebts(data) {
  localStorage.setItem('debts', JSON.stringify(data));
}

// Cargar negocios en select
function loadBusinessSelect() {
  businessSelect.innerHTML = '';
  const businesses = getBusinesses().filter(b => b.ownerId === user.id);

  businesses.forEach(b => {
    businessSelect.innerHTML += `
      <option value="${b.id}">${b.name}</option>
    `;
  });

  loadClients();
}

// Cargar clientes del negocio
function loadClients() {
  clientList.innerHTML = '';

  const businessId = businessSelect.value;
  const relations = getClientBusinesses().filter(r => r.businessId === businessId);
  const users = getUsers();

  if (relations.length === 0) {
    clientList.innerHTML = `<li class="list-group-item text-muted">Sin clientes</li>`;
    return;
  }

  relations.forEach(rel => {
    const client = users.find(u => u.id === rel.clientId);

    clientList.innerHTML += `
      <li class="list-group-item">
        <strong>${client.name}</strong>
        <button class="btn btn-sm btn-outline-primary float-end"
          onclick="addDebt('${client.id}')">
          Agregar deuda
        </button>
      </li>
    `;
  });
}

window.addDebt = (clientId) => {
  const detail = prompt('Detalle de la deuda');
  const amount = prompt('Monto');

  if (!detail || !amount) return;

  const debts = getDebts();

  debts.push({
    id: generateId('debt'),
    businessId: businessSelect.value,
    clientId,
    detail,
    amount: Number(amount),
    date: new Date().toLocaleDateString()
  });

  saveDebts(debts);
  alert('Deuda agregada');
};

businessSelect.onchange = loadClients;
loadBusinessSelect();

const paymentList = document.getElementById('paymentList');

function getPayments() {
  return JSON.parse(localStorage.getItem('payments')) || [];
}

function savePayments(data) {
  localStorage.setItem('payments', JSON.stringify(data));
}

function renderPayments() {
  paymentList.innerHTML = '';

  const payments = getPayments().filter(p => p.status === 'pendiente');
  const debts = getDebts();
  const users = getUsers();

  if (payments.length === 0) {
    paymentList.innerHTML = `<li class="list-group-item text-muted">Sin pagos pendientes</li>`;
    return;
  }

  payments.forEach(p => {
    const client = users.find(u => u.id === p.clientId);
    const debt = debts.find(d => d.id === p.debtId);

    paymentList.innerHTML += `
      <li class="list-group-item">
        <strong>${client.name}</strong> – $${p.amount}
        <button class="btn btn-sm btn-success float-end"
          onclick="confirmPayment('${p.id}')">
          Confirmar
        </button>
      </li>
    `;
  });
}

window.confirmPayment = (paymentId) => {
  const payments = getPayments();
  const debts = getDebts();

  const payment = payments.find(p => p.id === paymentId);
  const debt = debts.find(d => d.id === payment.debtId);

  debt.amount -= payment.amount;

  if (debt.amount <= 0) {
    const index = debts.indexOf(debt);
    debts.splice(index, 1);
  }

  payment.status = 'confirmado';

  saveDebts(debts);
  savePayments(payments);

  renderPayments();
};

renderPayments();
