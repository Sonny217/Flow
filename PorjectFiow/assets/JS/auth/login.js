import { generateId } from '../utils/ids.js';
import { db } from '../data/mock_db.js';

const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');

document.getElementById('showRegister').onclick = () => {
  loginSection.classList.add('d-none');
  registerSection.classList.remove('d-none');
};

document.getElementById('showLogin').onclick = () => {
  registerSection.classList.add('d-none');
  loginSection.classList.remove('d-none');
};

// REGISTRO
document.getElementById('registerForm').onsubmit = (e) => {
  e.preventDefault();

  const [nameInput, emailInput] = e.target.elements;
  const users = db.getUsers();

  const exists = users.find(u => u.email === emailInput.value);
  if (exists) {
    alert('Este correo ya está registrado');
    return;
  }

  const newUser = {
    id: generateId('user'),
    name: nameInput.value,
    email: emailInput.value,
    role: null
  };

  users.push(newUser);
  db.saveUsers(users);
  db.setCurrentUser(newUser);

  window.location.href = 'role_select.html';
};

// LOGIN
document.getElementById('loginForm').onsubmit = (e) => {
  e.preventDefault();

  const email = e.target.elements[0].value;
  const users = db.getUsers();

  const user = users.find(u => u.email === email);
  if (!user) {
    alert('Usuario no encontrado');
    return;
  }

  db.setCurrentUser(user);
  window.location.href = 'role_select.html';
};

import { generateId } from '../utils/ids.js';

// Funciones de mock-db
const db = {
  getUsers: () => JSON.parse(localStorage.getItem('users')) || [],
  saveUsers: (data) => localStorage.setItem('users', JSON.stringify(data)),
  setCurrentUser: (user) => localStorage.setItem('currentUser', JSON.stringify(user)),
};

const loginBtn = document.getElementById('loginBtn');

loginBtn.onclick = () => {
  let users = db.getUsers();

  // Creamos un usuario temporal si no hay usuarios
  let user = users.find(u => u.tempUser);
  if (!user) {
    user = {
      id: generateId('usr'),
      name: 'Usuario Demo',
      email: 'demo@demo.com',
      tempUser: true // marcador para saber que es demo
    };
    users.push(user);
    db.saveUsers(users);
  }

  db.setCurrentUser(user);

  // Redirige a selección de rol
  window.location.href = 'role-select.html';
};
