import { generateId } from '../utils/ids.js';

const user = JSON.parse(localStorage.getItem('currentUser'));

if (!user || user.role !== 'cliente') {
  window.location.href = '../index.html';
}

const logoutBtn = document.getElementById('logoutBtn');
const businessList = document.getElementById('businessList');
const joinForm = document.getElementById('joinForm');

// Helpers
function getBusinesses() {
  return JSON.parse(localStorage.getItem('businesses')) || [];
}

function getClientBusinesses() {
  return JSON.parse(localStorage.getItem('clientBusinesses')) || [];
}

function saveClientBusinesses(data) {
  localStorage.setItem('clientBusinesses', JSON.stringify(data));
}

// Render negocios del cliente
function renderBusinesses() {
  businessList.innerHTML = '';

  const relations = getClientBusinesses()
    .filter(cb => cb.clientId === user.id);

  if (relations.length === 0) {
    businessList.innerHTML = `
      <li class="list-group-item text-muted">
        Aún no estás unido a ningún negocio.
      </li>`;
    return;
  }

  const businesses = getBusinesses();

  relations.forEach(rel => {
    const business = businesses.find(b => b.id === rel.businessId);
    if (!business) return;

    businessList.innerHTML += `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        ${business.name}
        <span class="badge bg-secondary">Activo</span>
      </li>
    `;
  });
}

// Unirse a negocio
joinForm.onsubmit = (e) => {
  e.preventDefault();

  const code = joinForm.elements[0].value;
  const businesses = getBusinesses();
  const business = businesses.find(b => b.code == code);

  if (!business) {
    alert('Código inválido');
    return;
  }

  const relations = getClientBusinesses();

  const exists = relations.find(r =>
    r.clientId === user.id && r.businessId === business.id
  );

  if (exists) {
    alert('Ya estás unido a este negocio');
    return;
  }

  relations.push({
    id: generateId('cb'),
    clientId: user.id,
    businessId: business.id
  });

  saveClientBusinesses(relations);
  joinForm.reset();
  renderBusinesses();
};

// Logout
logoutBtn.onclick = () => {
  localStorage.removeItem('currentUser');
  window.location.href = '../index.html';
};

renderBusinesses();

const debtList = document.getElementById('debtList');
const totalDebt = document.getElementById('totalDebt');

function getDebts() {
  return JSON.parse(localStorage.getItem('debts')) || [];
}

function renderDebts() {
  debtList.innerHTML = '';
  let total = 0;

  const debts = getDebts().filter(d => d.clientId === user.id);
  const businesses = getBusinesses();

  if (debts.length === 0) {
    debtList.innerHTML = `<li class="list-group-item text-muted">Sin deudas</li>`;
    totalDebt.textContent = '0';
    return;
  }

  debts.forEach(d => {
    const business = businesses.find(b => b.id === d.businessId);
    total += d.amount;

    debtList.innerHTML += `
      <li class="list-group-item">
        <strong>${business.name}</strong><br>
        ${d.detail} – $${d.amount}<br>
        <small class="text-muted">${d.date}</small>
      </li>
    `;
  });

  totalDebt.textContent = total;
}

renderDebts();

const scanQRBtn = document.getElementById('scanQRBtn');

scanQRBtn.onclick = () => {
  // Simulamos el escaneo del QR pidiendo el código
  const code = prompt('Simula escanear QR: ingresa el código de 4 dígitos');

  if (!code) return;

  const businesses = getBusinesses();
  const business = businesses.find(b => b.code == code);

  if (!business) {
    alert('Código inválido');
    return;
  }

  const relations = getClientBusinesses();

  const exists = relations.find(r => r.clientId === user.id && r.businessId === business.id);
  if (exists) {
    alert('Ya estás unido a este negocio');
    return;
  }

  relations.push({
    id: generateId('cb'),
    clientId: user.id,
    businessId: business.id
  });

  saveClientBusinesses(relations);
  renderBusinesses();
  alert(`¡Te has unido a ${business.name} correctamente!`);
};
