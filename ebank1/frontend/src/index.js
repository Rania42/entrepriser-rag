import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Debug: Afficher l'état du localStorage au démarrage
console.log('🚀 Application starting...');
console.log('📦 localStorage state:');
console.log('  - token:', localStorage.getItem('token') ? 'present (' + localStorage.getItem('token').substring(0, 20) + '...)' : 'absent');
console.log('  - username:', localStorage.getItem('username'));
console.log('  - roles:', localStorage.getItem('roles'));

// Vérifier si les rôles sont corrompus (vide ou invalide)
const storedRoles = localStorage.getItem('roles');
if (storedRoles) {
  try {
    const parsed = JSON.parse(storedRoles);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      console.warn('⚠️ Roles vides ou invalides dans localStorage');
    }
  } catch (e) {
    console.error('❌ Erreur parsing roles:', e);
    console.log('🧹 Nettoyage du localStorage...');
    localStorage.removeItem('roles');
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
