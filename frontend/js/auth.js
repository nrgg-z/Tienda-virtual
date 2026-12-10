// auth.js — Maneja los formularios de login y de registro.
// Depende de api.js (debe cargarse antes en el HTML).

// ─── Utilidades de UI ─────────────────────────────────────────────────────────

function mostrarError(elementId, mensaje) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = mensaje;
  el.classList.add('visible');
}

function ocultarError(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.classList.remove('visible');
}

// ─── Formulario de LOGIN ──────────────────────────────────────────────────────

const formLogin = document.getElementById('form-login');

if (formLogin) {
  // Si ya hay sesión activa, no tiene sentido estar en login
  if (localStorage.getItem('token')) {
    window.location.href = 'index.html';
  }

  // Mostrar mensaje de éxito si viene de un registro reciente
  const params = new URLSearchParams(window.location.search);
  if (params.get('registered')) {
    const msgExito = document.getElementById('msg-registro-exito');
    if (msgExito) msgExito.classList.add('visible');
  }

  formLogin.addEventListener('submit', async function (e) {
    e.preventDefault();
    ocultarError('error-login');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const btn = document.getElementById('btn-login');

    if (!email || !password) {
      mostrarError('error-login', 'Por favor completa todos los campos');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Iniciando sesión...';

    try {
      const data = await loginUsuario(email, password);

      // Guardar token y datos del usuario en localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      // Ir al catálogo (o a la página que pidió el login)
      const redirect = params.get('redirect') || 'index.html';
      window.location.href = redirect;
    } catch (error) {
      mostrarError('error-login', error.message);
      btn.disabled = false;
      btn.textContent = 'Iniciar sesión';
    }
  });
}

// ─── Formulario de REGISTRO ───────────────────────────────────────────────────

const formRegistro = document.getElementById('form-registro');

if (formRegistro) {
  // Si ya hay sesión activa, no tiene sentido registrarse
  if (localStorage.getItem('token')) {
    window.location.href = 'index.html';
  }

  formRegistro.addEventListener('submit', async function (e) {
    e.preventDefault();
    ocultarError('error-registro');

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const btn = document.getElementById('btn-registro');

    if (!nombre || !email || !password) {
      mostrarError('error-registro', 'Por favor completa todos los campos');
      return;
    }

    if (password.length < 6) {
      mostrarError('error-registro', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Creando cuenta...';

    try {
      await registrarUsuario(nombre, email, password);

      // Redirigir al login con mensaje de éxito
      window.location.href = 'login.html?registered=1';
    } catch (error) {
      mostrarError('error-registro', error.message);
      btn.disabled = false;
      btn.textContent = 'Crear cuenta';
    }
  });
}