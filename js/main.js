// =========================================================
// ProShop Ignacio - JavaScript común a todas las páginas
// Usa los componentes de Bootstrap: Modal, Toast y Carousel
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  const modalEl = document.getElementById('modalAviso');
  const modal = modalEl ? new bootstrap.Modal(modalEl) : null;
  const toastEl = document.getElementById('toastCarrito');
  const toast = toastEl ? new bootstrap.Toast(toastEl, { delay: 3500 }) : null;

  // ---------- Contador del carrito (se guarda en el navegador) ----------
  const contadores = document.querySelectorAll('.contador-carrito');
  let enCarrito = parseInt(localStorage.getItem('proshop-carrito') ?? '2', 10);
  const pintarContador = () => contadores.forEach(c => (c.textContent = enCarrito));
  pintarContador();

  // ---------- Modal de aviso ----------
  function mostrarAviso({ titulo, texto, boton, enlace }) {
    if (!modal) return;
    document.getElementById('modalAvisoTitulo').textContent = titulo || '¡Hecho!';
    document.getElementById('modalAvisoTexto').textContent = texto || '';
    const a = document.getElementById('modalAvisoEnlace');
    a.textContent = boton || 'Continuar';
    a.href = enlace || 'index.html';
    modal.show();
  }

  // ---------- Formularios que abren el modal al enviarse ----------
  // Validación de Bootstrap: clase .was-validated + mensajes .invalid-feedback
  document.querySelectorAll('form.form-modal').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();

      // Registro: las dos contraseñas deben coincidir
      const pass = form.querySelector('#password');
      const pass2 = form.querySelector('#password2');
      if (pass && pass2) {
        pass2.setCustomValidity(pass.value === pass2.value ? '' : 'No coinciden');
      }

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        if (!form.querySelector('.invalid-feedback')) form.reportValidity();
        return;
      }

      const d = form.dataset;
      const pedido = 'PS-' + Math.floor(100000 + Math.random() * 900000);
      mostrarAviso({
        titulo: d.modalTitulo,
        texto: (d.modalTexto || '').replace('{pedido}', pedido),
        boton: d.modalBoton,
        enlace: d.modalEnlace,
      });

      if (form.id === 'formPago') {
        enCarrito = 0;
        localStorage.setItem('proshop-carrito', '0');
        pintarContador();
      }
      form.reset();
      form.classList.remove('was-validated');
    });
  });

  // ---------- Botones "Añadir al carrito" -> Toast ----------
  document.querySelectorAll('.btn-anadir').forEach(btn => {
    btn.addEventListener('click', () => {
      const cantidad = parseInt(document.getElementById('cantidad')?.value || '1', 10);
      enCarrito += btn.dataset.usaCantidad ? cantidad : 1;
      localStorage.setItem('proshop-carrito', enCarrito);
      pintarContador();
      if (toast) {
        document.getElementById('toastTexto').textContent =
          `«${btn.dataset.producto}» añadido al carrito.`;
        toast.show();
      }
    });
  });

  // ---------- Filtros de la tienda de novedades ----------
  const filtros = document.querySelectorAll('.filtros-novedades [data-filtro]');
  filtros.forEach(f => {
    f.addEventListener('click', e => {
      e.preventDefault();
      filtros.forEach(x => x.classList.remove('active'));
      f.classList.add('active');
      const cat = f.dataset.filtro;
      document.querySelectorAll('.item-novedad').forEach(item => {
        item.classList.toggle('oculto', cat !== 'todos' && item.dataset.categoria !== cat);
      });
    });
  });

  // ---------- Miniaturas del carrusel del detalle ----------
  const carruselDetalle = document.getElementById('carruselDetalle');
  if (carruselDetalle) {
    const minis = document.querySelectorAll('.miniaturas img');
    carruselDetalle.addEventListener('slide.bs.carousel', e => {
      minis.forEach((m, i) => m.classList.toggle('active', i === e.to));
    });
  }

  // ---------- Selector de cantidad (+ / -) ----------
  document.querySelectorAll('[data-cantidad]').forEach(b => {
    b.addEventListener('click', () => {
      const input = document.getElementById('cantidad');
      const v = Math.min(10, Math.max(1, parseInt(input.value, 10) + parseInt(b.dataset.cantidad, 10)));
      input.value = v;
    });
  });

  // ---------- Página de pago: envío, cupón y método de pago ----------
  const formPago = document.getElementById('formPago');
  if (formPago) {
    const subtotal = parseFloat(formPago.dataset.subtotal);
    let descuento = 0;
    const euros = n => n.toFixed(2).replace('.', ',') + ' €';

    const recalcular = () => {
      const envio = parseFloat(formPago.querySelector('input[name="envio"]:checked').dataset.precio);
      document.getElementById('lineaEnvio').textContent = envio ? euros(envio) : 'Gratis';
      document.getElementById('lineaDescuento').textContent = '−' + euros(descuento);
      document.getElementById('filaDescuento').classList.toggle('d-none', !descuento);
      document.getElementById('lineaTotal').textContent = euros(subtotal - descuento + envio);
    };

    formPago.querySelectorAll('input[name="envio"]').forEach(r => r.addEventListener('change', recalcular));

    document.getElementById('btnCupon').addEventListener('click', () => {
      const input = document.getElementById('cupon');
      const ok = input.value.trim().toUpperCase() === 'PROSHOP10';
      input.classList.toggle('is-valid', ok);
      input.classList.toggle('is-invalid', !ok);
      descuento = ok ? Math.round(subtotal * 10) / 100 : 0;
      recalcular();
    });

    // Solo se piden los datos de la tarjeta si se paga con tarjeta
    const datosTarjeta = document.getElementById('datosTarjeta');
    const collapse = new bootstrap.Collapse(datosTarjeta, { toggle: false });
    formPago.querySelectorAll('input[name="metodo"]').forEach(r => {
      r.addEventListener('change', () => {
        const tarjeta = r.value === 'tarjeta';
        tarjeta ? collapse.show() : collapse.hide();
        datosTarjeta.querySelectorAll('input').forEach(i => (i.required = tarjeta));
      });
    });

    recalcular();
  }
});
