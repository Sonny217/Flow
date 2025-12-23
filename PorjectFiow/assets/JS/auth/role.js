import { db } from '../data/mock_db.js';

const user = JSON.parse(localStorage.getItem('currentUser'));

if (!user) {
  window.location.href = 'index.html';
}

document.querySelectorAll('button[data-role]').forEach(button => {
  button.addEventListener('click', () => {
    const role = button.dataset.role;

    // Actualizar usuario
    user.role = role;

    const users = db.getUsers();
    const updatedUsers = users.map(u =>
      u.id === user.id ? user : u
    );

    db.saveUsers(updatedUsers);
    db.setCurrentUser(user);

    // Redirección
    if (role === 'cliente') {
      window.location.href = 'Dashboards/cliente.html';
    } else {
      window.location.href = 'Dashboards/propietario.html';
    }
  });
});
