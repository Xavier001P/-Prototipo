/* ============================================
   VITALMENTE - SISTEMA COMPLETO CON LÓGICA
   ============================================ */

// ============ DATA LAYER (LocalStorage) ============
const DB = {
    get(key) {
        try { return JSON.parse(localStorage.getItem('vm_' + key)); }
        catch { return null; }
    },
    set(key, val) { localStorage.setItem('vm_' + key, JSON.stringify(val)); },
    remove(key) { localStorage.removeItem('vm_' + key); }
};

// ============ SEED DATA ============
function seedData() {
    if (!DB.get('seeded')) {
        // Usuarios por defecto
        DB.set('users', [
            { id: 1, usuario: 'admin', password: 'admin123', nombre: 'Administrador', rol: 'admin' },
            { id: 2, usuario: 'roberto', password: '1234', nombre: 'Roberto García', rol: 'usuario' },
            { id: 3, usuario: 'marta', password: '1234', nombre: 'Marta González', rol: 'usuario' }
        ]);
        // Medicamentos
        DB.set('medicamentos', [
            { id: 1, userId: 2, nombre: 'Losartán', dosis: '50mg', hora: '08:00', tipo: 'Presión', activo: true },
            { id: 2, userId: 2, nombre: 'Aspirina Protect', dosis: '100mg', hora: '14:00', tipo: 'Corazón', activo: true },
            { id: 3, userId: 2, nombre: 'Atorvastatina', dosis: '20mg', hora: '20:00', tipo: 'Colesterol', activo: true },
            { id: 4, userId: 3, nombre: 'Metformina', dosis: '500mg', hora: '07:00', tipo: 'Diabetes', activo: true }
        ]);
        // Vitales
        const hoy = new Date();
        DB.set('vitales', [
            { id: 1, userId: 2, sistolica: 125, diastolica: 82, pulso: 72, fecha: new Date(hoy - 0).toISOString() },
            { id: 2, userId: 2, sistolica: 118, diastolica: 78, pulso: 68, fecha: new Date(hoy - 86400000).toISOString() },
            { id: 3, userId: 2, sistolica: 140, diastolica: 90, pulso: 80, fecha: new Date(hoy - 172800000).toISOString() },
            { id: 4, userId: 2, sistolica: 130, diastolica: 85, pulso: 75, fecha: new Date(hoy - 259200000).toISOString() },
            { id: 5, userId: 2, sistolica: 122, diastolica: 79, pulso: 70, fecha: new Date(hoy - 345600000).toISOString() },
            { id: 6, userId: 2, sistolica: 135, diastolica: 88, pulso: 78, fecha: new Date(hoy - 432000000).toISOString() },
            { id: 7, userId: 2, sistolica: 128, diastolica: 83, pulso: 73, fecha: new Date(hoy - 518400000).toISOString() }
        ]);
        // Tomas de medicamentos
        DB.set('tomas', [
            { id: 1, medId: 1, userId: 2, fecha: hoy.toISOString().split('T')[0], tomada: true, horaReal: '08:15' }
        ]);
        // Contactos de emergencia
        DB.set('contactos', [
            { id: 1, userId: 2, nombre: 'María García', relacion: 'Hija', telefono: '0999123456', esPrincipal: true },
            { id: 2, userId: 2, nombre: 'Dr. Ricardo Pérez', relacion: 'Médico Cabecera', telefono: '0998765432', esPrincipal: false },
            { id: 3, userId: 2, nombre: 'Carlos García', relacion: 'Hijo', telefono: '0997654321', esPrincipal: false }
        ]);
        // Puntuaciones juegos
        DB.set('puntuaciones', [
            { id: 1, userId: 2, juego: 'Memoria', puntos: 450, fecha: new Date(hoy - 86400000).toISOString() },
            { id: 2, userId: 2, juego: 'Cálculo', puntos: 380, fecha: new Date(hoy - 172800000).toISOString() },
            { id: 3, userId: 2, juego: 'Memoria', puntos: 520, fecha: new Date(hoy - 259200000).toISOString() }
        ]);
        DB.set('seeded', true);
    }
}

// ============ AUTH ============
function getCurrentUser() {
    return DB.get('currentUser');
}

function login(usuario, password) {
    const users = DB.get('users') || [];
    const user = users.find(u => u.usuario === usuario && u.password === password);
    if (user) {
        DB.set('currentUser', user);
        return { success: true, user };
    }
    return { success: false, message: 'Usuario o contraseña incorrectos' };
}

function logout() {
    DB.remove('currentUser');
    window.location.href = '../index.html';
}

function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

// ============ TOAST NOTIFICATIONS ============
function showToast(message, type = 'success') {
    const existing = document.querySelector('.vm-toast');
    if (existing) existing.remove();

    const icons = { success: 'bi-check-circle-fill', error: 'bi-x-circle-fill', warning: 'bi-exclamation-triangle-fill' };
    const toast = document.createElement('div');
    toast.className = `vm-toast vm-toast-${type}`;
    toast.innerHTML = `<i class="bi ${icons[type] || icons.success}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ============ UTILITY ============
function formatDate(isoString) {
    const d = new Date(isoString);
    const hoy = new Date();
    const ayer = new Date(hoy - 86400000);
    const opts = { hour: '2-digit', minute: '2-digit' };
    if (d.toDateString() === hoy.toDateString()) return 'Hoy, ' + d.toLocaleTimeString('es', opts);
    if (d.toDateString() === ayer.toDateString()) return 'Ayer, ' + d.toLocaleTimeString('es', opts);
    return d.toLocaleDateString('es', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('es', opts);
}

function getEstadoPresion(sis, dia) {
    if (sis < 120 && dia < 80) return { text: 'Óptimo', class: 'vm-badge-success' };
    if (sis < 140 && dia < 90) return { text: 'Normal', class: 'vm-badge-success' };
    if (sis < 160 && dia < 100) return { text: 'Alto', class: 'vm-badge-warning' };
    return { text: 'Muy Alto', class: 'vm-badge-danger' };
}

function nextId(arr) {
    return arr.length > 0 ? Math.max(...arr.map(i => i.id)) + 1 : 1;
}

function getSaludo() {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
}

// ============ LOGIN PAGE ============
function initLogin() {
    seedData();
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const usuario = document.getElementById('inputUsuario').value.trim();
        const password = document.getElementById('inputPassword').value.trim();
        const errorEl = document.getElementById('loginError');

        // Reset errors
        document.querySelectorAll('.vm-input').forEach(i => i.classList.remove('error'));
        errorEl.style.display = 'none';

        let valid = true;
        if (!usuario) { document.getElementById('inputUsuario').classList.add('error'); valid = false; }
        if (!password) { document.getElementById('inputPassword').classList.add('error'); valid = false; }
        if (!valid) { errorEl.textContent = 'Por favor completa todos los campos'; errorEl.style.display = 'block'; return; }

        const result = login(usuario, password);
        if (result.success) {
            showToast(`¡Bienvenido, ${result.user.nombre}!`);
            setTimeout(() => window.location.href = 'panel.html', 800);
        } else {
            errorEl.textContent = result.message;
            errorEl.style.display = 'block';
            document.getElementById('inputPassword').classList.add('error');
        }
    });
}

// ============ REGISTRO PAGE ============
function initRegistro() {
    seedData();
    const form = document.getElementById('registroForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const nombre = document.getElementById('regNombre').value.trim();
        const usuario = document.getElementById('regUsuario').value.trim();
        const password = document.getElementById('regPassword').value.trim();
        const edad = document.getElementById('regEdad').value.trim();

        // Validation
        let valid = true;
        document.querySelectorAll('.vm-input').forEach(i => i.classList.remove('error'));
        document.querySelectorAll('.vm-error-text').forEach(e => e.classList.remove('show'));

        if (!nombre) { markError('regNombre', 'errorNombre', 'Ingresa tu nombre'); valid = false; }
        if (!usuario) { markError('regUsuario', 'errorUsuario', 'Ingresa un usuario'); valid = false; }
        if (usuario.length < 3) { markError('regUsuario', 'errorUsuario', 'Mínimo 3 caracteres'); valid = false; }
        if (!password) { markError('regPassword', 'errorPassword', 'Ingresa una contraseña'); valid = false; }
        if (password.length < 4) { markError('regPassword', 'errorPassword', 'Mínimo 4 caracteres'); valid = false; }

        // Check existing user
        const users = DB.get('users') || [];
        if (users.find(u => u.usuario === usuario)) {
            markError('regUsuario', 'errorUsuario', 'Este usuario ya existe');
            valid = false;
        }

        if (!valid) return;

        const newUser = {
            id: nextId(users),
            usuario,
            password,
            nombre,
            edad: edad ? parseInt(edad) : null,
            rol: 'usuario'
        };
        users.push(newUser);
        DB.set('users', users);
        DB.set('currentUser', newUser);

        showToast(`¡Bienvenido a VitalMente, ${nombre}!`);
        setTimeout(() => window.location.href = 'panel.html', 1000);
    });
}

function markError(inputId, errorId, msg) {
    document.getElementById(inputId).classList.add('error');
    const err = document.getElementById(errorId);
    if (err) { err.textContent = msg; err.classList.add('show'); }
}

// ============ PANEL PAGE ============
function initPanel() {
    const user = requireAuth();
    if (!user) return;

    const nameEl = document.getElementById('userName');
    const greetEl = document.getElementById('userGreeting');
    const avatarEl = document.getElementById('userAvatar');
    const navName = document.getElementById('navUserName');

    if (nameEl) nameEl.textContent = user.nombre.split(' ')[0];
    if (greetEl) greetEl.textContent = getSaludo();
    if (navName) navName.textContent = user.nombre;
    if (avatarEl) avatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.nombre)}&background=16A34A&color=fff&size=80`;

    // Stats
    const vitales = (DB.get('vitales') || []).filter(v => v.userId === user.id);
    const meds = (DB.get('medicamentos') || []).filter(m => m.userId === user.id && m.activo);
    const hoyStr = new Date().toISOString().split('T')[0];
    const tomasHoy = (DB.get('tomas') || []).filter(t => t.userId === user.id && t.fecha === hoyStr && t.tomada);
    const puntos = (DB.get('puntuaciones') || []).filter(p => p.userId === user.id);
    const totalPuntos = puntos.reduce((sum, p) => sum + p.puntos, 0);

    const lastVital = vitales[0];
    if (lastVital) {
        const el = document.getElementById('lastPresion');
        if (el) el.textContent = `${lastVital.sistolica}/${lastVital.diastolica}`;
    }
    const medCountEl = document.getElementById('medCount');
    if (medCountEl) medCountEl.textContent = `${tomasHoy.length}/${meds.length}`;
    const puntosEl = document.getElementById('totalPuntos');
    if (puntosEl) puntosEl.textContent = totalPuntos.toLocaleString();
}

// ============ VITALES PAGE ============
function initVitales() {
    const user = requireAuth();
    if (!user) return;

    renderMedicacion(user);
    renderHistorialVitales(user);
    renderMiniChart(user);

    const form = document.getElementById('formVitales');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const sis = parseInt(document.getElementById('inputSistolica').value);
            const dia = parseInt(document.getElementById('inputDiastolica').value);
            const pulso = parseInt(document.getElementById('inputPulso').value) || 0;

            if (!sis || !dia || sis < 60 || sis > 250 || dia < 40 || dia > 150) {
                showToast('Valores de presión no válidos', 'error');
                return;
            }

            const vitales = DB.get('vitales') || [];
            vitales.unshift({
                id: nextId(vitales),
                userId: user.id,
                sistolica: sis,
                diastolica: dia,
                pulso: pulso,
                fecha: new Date().toISOString()
            });
            DB.set('vitales', vitales);

            form.reset();
            showToast('Medición guardada correctamente');
            renderHistorialVitales(user);
            renderMiniChart(user);

            // Alerta si es alta
            if (sis >= 140 || dia >= 90) {
                setTimeout(() => showToast('⚠️ Presión elevada. Considera consultar a tu médico.', 'warning'), 1500);
            }
        });
    }
}

function renderMedicacion(user) {
    const container = document.getElementById('listaMedicacion');
    if (!container) return;

    const meds = (DB.get('medicamentos') || []).filter(m => m.userId === user.id && m.activo);
    const hoyStr = new Date().toISOString().split('T')[0];
    const tomas = (DB.get('tomas') || []).filter(t => t.userId === user.id && t.fecha === hoyStr);

    container.innerHTML = meds.map(med => {
        const tomada = tomas.find(t => t.medId === med.id && t.tomada);
        return `
            <div class="d-flex align-items-center justify-content-between p-3 ${tomada ? 'opacity-50' : ''}" style="border-bottom: 1px solid var(--gray-100);">
                <div>
                    <span class="vm-badge ${tomada ? 'vm-badge-success' : 'vm-badge-warning'}" style="font-size:.7rem;">${med.hora}</span>
                    <h6 class="mb-0 mt-1 fw-bold ${tomada ? 'text-decoration-line-through text-muted' : ''}">${med.nombre}</h6>
                    <small class="text-muted">${med.dosis} · ${med.tipo}</small>
                </div>
                ${tomada
                    ? '<i class="bi bi-check-circle-fill text-success" style="font-size:1.5rem;"></i>'
                    : `<button onclick="marcarTomada(${med.id})" class="btn-vm btn-vm-outline" style="padding:8px 16px;font-size:.8rem;">
                        <i class="bi bi-check-lg"></i> Tomar
                       </button>`
                }
            </div>`;
    }).join('');

    if (meds.length === 0) {
        container.innerHTML = '<div class="text-center p-4 text-muted"><i class="bi bi-capsule" style="font-size:2rem;"></i><p class="mt-2">No hay medicamentos configurados</p></div>';
    }
}

function marcarTomada(medId) {
    const user = getCurrentUser();
    const tomas = DB.get('tomas') || [];
    const hoyStr = new Date().toISOString().split('T')[0];
    const ahora = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

    tomas.push({
        id: nextId(tomas),
        medId: medId,
        userId: user.id,
        fecha: hoyStr,
        tomada: true,
        horaReal: ahora
    });
    DB.set('tomas', tomas);
    showToast('¡Medicamento marcado como tomado!');
    renderMedicacion(user);
}

function renderHistorialVitales(user) {
    const container = document.getElementById('historialVitales');
    if (!container) return;

    const vitales = (DB.get('vitales') || []).filter(v => v.userId === user.id).slice(0, 10);

    container.innerHTML = vitales.map(v => {
        const estado = getEstadoPresion(v.sistolica, v.diastolica);
        return `<tr>
            <td>${formatDate(v.fecha)}</td>
            <td class="fw-bold">${v.sistolica} / ${v.diastolica}</td>
            <td>${v.pulso ? v.pulso + ' bpm' : '-'}</td>
            <td><span class="vm-badge ${estado.class}">${estado.text}</span></td>
        </tr>`;
    }).join('');
}

function renderMiniChart(user) {
    const container = document.getElementById('chartPresion');
    if (!container) return;

    const vitales = (DB.get('vitales') || []).filter(v => v.userId === user.id).slice(0, 7).reverse();
    const maxVal = Math.max(...vitales.map(v => v.sistolica), 160);

    container.innerHTML = vitales.map((v, i) => {
        const hSis = (v.sistolica / maxVal) * 100;
        const d = new Date(v.fecha);
        const label = d.toLocaleDateString('es', { weekday: 'short' });
        const color = v.sistolica >= 140 ? 'var(--accent)' : v.sistolica >= 130 ? '#fbbf24' : 'var(--primary)';
        return `<div class="vm-chart-bar-item" style="height:${hSis}%;background:${color};" title="${v.sistolica}/${v.diastolica}">
            <span class="vm-chart-bar-label">${label}</span>
        </div>`;
    }).join('');
}

// ============ CONFIGURACION - MEDICAMENTOS (CRUD) ============
function initConfigMedicamentos() {
    const user = requireAuth();
    if (!user) return;
    renderTablaMedicamentos(user);

    const form = document.getElementById('formMedicamento');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const nombre = document.getElementById('medNombre').value.trim();
            const dosis = document.getElementById('medDosis').value.trim();
            const hora = document.getElementById('medHora').value;
            const tipo = document.getElementById('medTipo').value;
            const editId = document.getElementById('medEditId').value;

            if (!nombre || !dosis || !hora || !tipo) {
                showToast('Completa todos los campos', 'error');
                return;
            }

            const meds = DB.get('medicamentos') || [];

            if (editId) {
                // Update
                const idx = meds.findIndex(m => m.id === parseInt(editId));
                if (idx > -1) {
                    meds[idx] = { ...meds[idx], nombre, dosis, hora, tipo };
                    DB.set('medicamentos', meds);
                    showToast('Medicamento actualizado');
                }
            } else {
                // Create
                meds.push({ id: nextId(meds), userId: user.id, nombre, dosis, hora, tipo, activo: true });
                DB.set('medicamentos', meds);
                showToast('Medicamento agregado');
            }

            form.reset();
            document.getElementById('medEditId').value = '';
            document.getElementById('formMedTitle').textContent = 'Agregar Medicamento';
            renderTablaMedicamentos(user);
        });
    }
}

function renderTablaMedicamentos(user) {
    const tbody = document.getElementById('tablaMedicamentos');
    if (!tbody) return;

    const meds = (DB.get('medicamentos') || []).filter(m => m.userId === user.id);

    tbody.innerHTML = meds.map(m => `
        <tr>
            <td><strong>${m.nombre}</strong></td>
            <td>${m.dosis}</td>
            <td>${m.hora}</td>
            <td><span class="vm-badge vm-badge-info">${m.tipo}</span></td>
            <td><span class="vm-badge ${m.activo ? 'vm-badge-success' : 'vm-badge-danger'}">${m.activo ? 'Activo' : 'Inactivo'}</span></td>
            <td>
                <div class="vm-config-actions">
                    <button class="btn-edit" onclick="editarMedicamento(${m.id})" title="Editar"><i class="bi bi-pencil"></i></button>
                    <button class="btn-delete" onclick="eliminarMedicamento(${m.id})" title="Eliminar"><i class="bi bi-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');

    if (meds.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No hay medicamentos registrados</td></tr>';
    }

    // Counter
    const counter = document.getElementById('medCounter');
    if (counter) counter.textContent = meds.length;
}

function editarMedicamento(id) {
    const meds = DB.get('medicamentos') || [];
    const med = meds.find(m => m.id === id);
    if (!med) return;

    document.getElementById('medNombre').value = med.nombre;
    document.getElementById('medDosis').value = med.dosis;
    document.getElementById('medHora').value = med.hora;
    document.getElementById('medTipo').value = med.tipo;
    document.getElementById('medEditId').value = med.id;
    document.getElementById('formMedTitle').textContent = 'Editar Medicamento';

    document.getElementById('formMedicamento').scrollIntoView({ behavior: 'smooth' });
}

function eliminarMedicamento(id) {
    if (!confirm('¿Estás seguro de eliminar este medicamento?')) return;
    let meds = DB.get('medicamentos') || [];
    meds = meds.filter(m => m.id !== id);
    DB.set('medicamentos', meds);
    showToast('Medicamento eliminado');
    renderTablaMedicamentos(getCurrentUser());
}

// ============ CONFIGURACION - CONTACTOS (CRUD) ============
function initConfigContactos() {
    const user = requireAuth();
    if (!user) return;
    renderTablaContactos(user);

    const form = document.getElementById('formContacto');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const nombre = document.getElementById('ctNombre').value.trim();
            const relacion = document.getElementById('ctRelacion').value.trim();
            const telefono = document.getElementById('ctTelefono').value.trim();
            const esPrincipal = document.getElementById('ctPrincipal').checked;
            const editId = document.getElementById('ctEditId').value;

            if (!nombre || !relacion || !telefono) {
                showToast('Completa todos los campos', 'error');
                return;
            }

            const contactos = DB.get('contactos') || [];

            if (editId) {
                const idx = contactos.findIndex(c => c.id === parseInt(editId));
                if (idx > -1) {
                    contactos[idx] = { ...contactos[idx], nombre, relacion, telefono, esPrincipal };
                    DB.set('contactos', contactos);
                    showToast('Contacto actualizado');
                }
            } else {
                contactos.push({ id: nextId(contactos), userId: user.id, nombre, relacion, telefono, esPrincipal });
                DB.set('contactos', contactos);
                showToast('Contacto agregado');
            }

            form.reset();
            document.getElementById('ctEditId').value = '';
            document.getElementById('formCtTitle').textContent = 'Agregar Contacto';
            renderTablaContactos(user);
        });
    }
}

function renderTablaContactos(user) {
    const tbody = document.getElementById('tablaContactos');
    if (!tbody) return;

    const contactos = (DB.get('contactos') || []).filter(c => c.userId === user.id);

    tbody.innerHTML = contactos.map(c => `
        <tr>
            <td><strong>${c.nombre}</strong></td>
            <td>${c.relacion}</td>
            <td>${c.telefono}</td>
            <td>${c.esPrincipal ? '<span class="vm-badge vm-badge-success">Principal</span>' : '<span class="vm-badge vm-badge-info">Secundario</span>'}</td>
            <td>
                <div class="vm-config-actions">
                    <button class="btn-edit" onclick="editarContacto(${c.id})" title="Editar"><i class="bi bi-pencil"></i></button>
                    <button class="btn-delete" onclick="eliminarContacto(${c.id})" title="Eliminar"><i class="bi bi-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');

    if (contactos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No hay contactos registrados</td></tr>';
    }
}

function editarContacto(id) {
    const contactos = DB.get('contactos') || [];
    const ct = contactos.find(c => c.id === id);
    if (!ct) return;

    document.getElementById('ctNombre').value = ct.nombre;
    document.getElementById('ctRelacion').value = ct.relacion;
    document.getElementById('ctTelefono').value = ct.telefono;
    document.getElementById('ctPrincipal').checked = ct.esPrincipal;
    document.getElementById('ctEditId').value = ct.id;
    document.getElementById('formCtTitle').textContent = 'Editar Contacto';
    document.getElementById('formContacto').scrollIntoView({ behavior: 'smooth' });
}

function eliminarContacto(id) {
    if (!confirm('¿Estás seguro de eliminar este contacto?')) return;
    let contactos = DB.get('contactos') || [];
    contactos = contactos.filter(c => c.id !== id);
    DB.set('contactos', contactos);
    showToast('Contacto eliminado');
    renderTablaContactos(getCurrentUser());
}

// ============ CONFIGURACION - PERFIL ============
function initConfigPerfil() {
    const user = requireAuth();
    if (!user) return;

    document.getElementById('perfilNombre').value = user.nombre;
    document.getElementById('perfilUsuario').value = user.usuario;
    document.getElementById('perfilEdad').value = user.edad || '';

    const form = document.getElementById('formPerfil');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const nombre = document.getElementById('perfilNombre').value.trim();
            const passwordNew = document.getElementById('perfilPassword').value.trim();

            if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }

            const users = DB.get('users') || [];
            const idx = users.findIndex(u => u.id === user.id);
            if (idx > -1) {
                users[idx].nombre = nombre;
                users[idx].edad = document.getElementById('perfilEdad').value ? parseInt(document.getElementById('perfilEdad').value) : null;
                if (passwordNew && passwordNew.length >= 4) users[idx].password = passwordNew;
                DB.set('users', users);
                DB.set('currentUser', users[idx]);
                showToast('Perfil actualizado correctamente');
            }
        });
    }
}

// ============ GIMNASIO MENTAL ============
let memoryGame = { cards: [], flipped: [], matched: [], moves: 0, timer: null, seconds: 0, active: false };
let calcGame = { current: null, score: 0, total: 0, timer: null, seconds: 60 };

function initGimnasio() {
    const user = requireAuth();
    if (!user) return;

    // Stats
    const puntos = (DB.get('puntuaciones') || []).filter(p => p.userId === user.id);
    const total = puntos.reduce((s, p) => s + p.puntos, 0);
    const racha = calcularRacha(user.id);

    const totalEl = document.getElementById('totalPuntosGym');
    const rachaEl = document.getElementById('rachaGym');
    if (totalEl) totalEl.textContent = total.toLocaleString();
    if (rachaEl) rachaEl.textContent = racha;
}

function calcularRacha(userId) {
    const puntos = (DB.get('puntuaciones') || []).filter(p => p.userId === userId);
    if (puntos.length === 0) return 0;
    const fechas = [...new Set(puntos.map(p => new Date(p.fecha).toISOString().split('T')[0]))].sort().reverse();
    let racha = 0;
    const hoy = new Date();
    for (let i = 0; i < fechas.length; i++) {
        const expected = new Date(hoy - i * 86400000).toISOString().split('T')[0];
        if (fechas[i] === expected) racha++;
        else break;
    }
    return racha;
}

// Memory Game
function startMemoryGame() {
    const emojis = ['🍎', '🌻', '🎵', '🌙', '🐱', '🏠', '❤️', '⭐'];
    const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);

    memoryGame = { cards: deck, flipped: [], matched: [], moves: 0, seconds: 0, active: true };

    document.getElementById('gameSelector').style.display = 'none';
    document.getElementById('memoryGameArea').style.display = 'block';
    document.getElementById('memoryMoves').textContent = '0';
    document.getElementById('memoryTimer').textContent = '0:00';
    document.getElementById('memoryResult').style.display = 'none';

    const grid = document.getElementById('memoryGrid');
    grid.innerHTML = deck.map((emoji, i) => `
        <div class="memory-cell" data-index="${i}" onclick="flipCard(${i})">
            <span>${emoji}</span>
        </div>
    `).join('');

    memoryGame.timer = setInterval(() => {
        memoryGame.seconds++;
        const m = Math.floor(memoryGame.seconds / 60);
        const s = memoryGame.seconds % 60;
        document.getElementById('memoryTimer').textContent = `${m}:${s.toString().padStart(2, '0')}`;
    }, 1000);
}

function flipCard(index) {
    if (!memoryGame.active) return;
    if (memoryGame.flipped.length >= 2) return;
    if (memoryGame.flipped.includes(index)) return;
    if (memoryGame.matched.includes(index)) return;

    const cell = document.querySelectorAll('.memory-cell')[index];
    cell.classList.add('flipped');
    memoryGame.flipped.push(index);

    if (memoryGame.flipped.length === 2) {
        memoryGame.moves++;
        document.getElementById('memoryMoves').textContent = memoryGame.moves;

        const [a, b] = memoryGame.flipped;
        if (memoryGame.cards[a] === memoryGame.cards[b]) {
            memoryGame.matched.push(a, b);
            document.querySelectorAll('.memory-cell')[a].classList.add('matched');
            document.querySelectorAll('.memory-cell')[b].classList.add('matched');
            memoryGame.flipped = [];

            if (memoryGame.matched.length === memoryGame.cards.length) {
                endMemoryGame();
            }
        } else {
            memoryGame.active = false;
            setTimeout(() => {
                document.querySelectorAll('.memory-cell')[a].classList.remove('flipped');
                document.querySelectorAll('.memory-cell')[b].classList.remove('flipped');
                memoryGame.flipped = [];
                memoryGame.active = true;
            }, 800);
        }
    }
}

function endMemoryGame() {
    clearInterval(memoryGame.timer);
    memoryGame.active = false;

    const puntos = Math.max(100, 1000 - (memoryGame.moves * 20) - (memoryGame.seconds * 2));
    const user = getCurrentUser();

    const scores = DB.get('puntuaciones') || [];
    scores.push({ id: nextId(scores), userId: user.id, juego: 'Memoria', puntos, fecha: new Date().toISOString() });
    DB.set('puntuaciones', scores);

    document.getElementById('memoryResult').style.display = 'block';
    document.getElementById('memoryFinalScore').textContent = puntos;
    document.getElementById('memoryFinalMoves').textContent = memoryGame.moves;

    showToast(`¡Completaste el juego! +${puntos} puntos`);
}

// Calculo Game
function startCalcGame() {
    calcGame = { current: null, score: 0, total: 0, seconds: 60 };

    document.getElementById('gameSelector').style.display = 'none';
    document.getElementById('calcGameArea').style.display = 'block';
    document.getElementById('calcScore').textContent = '0';
    document.getElementById('calcTimer').textContent = '60';
    document.getElementById('calcResult').style.display = 'none';
    document.getElementById('calcFeedback').textContent = '';

    nextCalcQuestion();

    calcGame.timer = setInterval(() => {
        calcGame.seconds--;
        document.getElementById('calcTimer').textContent = calcGame.seconds;
        if (calcGame.seconds <= 0) endCalcGame();
    }, 1000);
}

function nextCalcQuestion() {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer;

    switch (op) {
        case '+': a = Math.floor(Math.random() * 50) + 10; b = Math.floor(Math.random() * 50) + 10; answer = a + b; break;
        case '-': a = Math.floor(Math.random() * 50) + 30; b = Math.floor(Math.random() * 30) + 1; answer = a - b; break;
        case '×': a = Math.floor(Math.random() * 12) + 2; b = Math.floor(Math.random() * 12) + 2; answer = a * b; break;
    }

    calcGame.current = { a, b, op, answer };
    calcGame.total++;
    document.getElementById('calcQuestion').textContent = `${a} ${op} ${b} = ?`;
    document.getElementById('calcAnswer').value = '';
    document.getElementById('calcAnswer').focus();
}

function checkCalcAnswer() {
    const userAnswer = parseInt(document.getElementById('calcAnswer').value);
    const feedback = document.getElementById('calcFeedback');

    if (isNaN(userAnswer)) return;

    if (userAnswer === calcGame.current.answer) {
        calcGame.score++;
        document.getElementById('calcScore').textContent = calcGame.score;
        feedback.textContent = '✅ ¡Correcto!';
        feedback.style.color = 'var(--primary)';
    } else {
        feedback.textContent = `❌ Era ${calcGame.current.answer}`;
        feedback.style.color = 'var(--danger)';
    }

    setTimeout(() => { feedback.textContent = ''; nextCalcQuestion(); }, 600);
}

function endCalcGame() {
    clearInterval(calcGame.timer);
    const puntos = calcGame.score * 50;
    const user = getCurrentUser();

    const scores = DB.get('puntuaciones') || [];
    scores.push({ id: nextId(scores), userId: user.id, juego: 'Cálculo', puntos, fecha: new Date().toISOString() });
    DB.set('puntuaciones', scores);

    document.getElementById('calcResult').style.display = 'block';
    document.getElementById('calcFinalScore').textContent = puntos;
    document.getElementById('calcFinalCorrect').textContent = `${calcGame.score}/${calcGame.total}`;

    showToast(`¡Tiempo! +${puntos} puntos`);
}

function backToGames() {
    if (memoryGame.timer) clearInterval(memoryGame.timer);
    if (calcGame.timer) clearInterval(calcGame.timer);
    document.getElementById('gameSelector').style.display = 'block';
    document.getElementById('memoryGameArea').style.display = 'none';
    document.getElementById('calcGameArea').style.display = 'none';
    initGimnasio();
}

// ============ COMUNIDAD / CHAT ============
let chatHistory = [];
const chatResponses = {
    'bien': ['¡Qué alegría escucharlo! 🎉 Aprovecha esa energía para dar un paseo o jugar en el Gimnasio Mental.', '¡Excelente! Recuerda que mantener el ánimo positivo es la mejor medicina. 😊'],
    'cansado': ['Es completamente normal sentirse así. ¿Has dormido bien? Descansar es importante. 🌙', 'Intenta hacer algunos estiramientos suaves, pueden ayudar a recuperar energía.'],
    'platicar': ['¡Claro que sí! Estoy aquí para escucharte. Cuéntame, ¿qué tienes en mente? 💬', 'Me encanta conversar contigo. ¿Hay algo especial que quieras compartir hoy?'],
    'triste': ['Lamento que te sientas así. Recuerda que no estás solo, estoy aquí para ti. 💚', 'Los días difíciles también pasan. ¿Te gustaría hablar de lo que te preocupa?'],
    'default': ['Entiendo. ¿Hay algo más en lo que pueda ayudarte hoy?', 'Gracias por compartir eso conmigo. ¿Te gustaría cambiar de tema o seguir conversando?']
};

function initComunidad() {
    const user = requireAuth();
    if (!user) return;
    chatHistory = [];

    const inputField = document.getElementById('chatInput');
    if (inputField) {
        inputField.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') sendChatMessage();
        });
    }

    // Initial bot message
    setTimeout(() => {
        addBotMessage(`Hola ${user.nombre.split(' ')[0]}, soy tu asistente. 😊 ¿Cómo te sientes hoy?`);
    }, 500);
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const msg = input.value.trim();
    if (!msg) return;

    addUserMessage(msg);
    input.value = '';

    // Show typing
    const typingEl = document.createElement('div');
    typingEl.className = 'vm-chat-bubble vm-chat-received';
    typingEl.id = 'typing';
    typingEl.innerHTML = '<em style="color:var(--gray-400);">Escribiendo...</em>';
    document.getElementById('chatMessages').appendChild(typingEl);
    scrollChat();

    setTimeout(() => {
        document.getElementById('typing')?.remove();
        const response = getChatResponse(msg);
        addBotMessage(response);
    }, 1000 + Math.random() * 1000);
}

function quickChat(msg) {
    document.getElementById('chatInput').value = msg;
    sendChatMessage();
    // Hide quick options after use
    const quickOpts = document.getElementById('quickOptions');
    if (quickOpts) quickOpts.style.display = 'none';
}

function getChatResponse(msg) {
    const lower = msg.toLowerCase();
    for (const [key, responses] of Object.entries(chatResponses)) {
        if (key !== 'default' && lower.includes(key)) {
            return responses[Math.floor(Math.random() * responses.length)];
        }
    }
    return chatResponses.default[Math.floor(Math.random() * chatResponses.default.length)];
}

function addUserMessage(text) {
    const container = document.getElementById('chatMessages');
    const bubble = document.createElement('div');
    bubble.className = 'vm-chat-bubble vm-chat-sent';
    bubble.textContent = text;
    container.appendChild(bubble);
    chatHistory.push({ role: 'user', text });
    scrollChat();
}

function addBotMessage(text) {
    const container = document.getElementById('chatMessages');
    const bubble = document.createElement('div');
    bubble.className = 'vm-chat-bubble vm-chat-received';
    bubble.innerHTML = text;
    container.appendChild(bubble);
    chatHistory.push({ role: 'bot', text });
    scrollChat();
}

function scrollChat() {
    const container = document.getElementById('chatMessages');
    container.scrollTop = container.scrollHeight;
}

// ============ AYUDA / EMERGENCIA ============
function initAyuda() {
    const user = requireAuth();
    if (!user) return;

    const container = document.getElementById('listaContactosEmergencia');
    if (!container) return;

    const contactos = (DB.get('contactos') || []).filter(c => c.userId === user.id);

    container.innerHTML = contactos.map(c => `
        <div class="vm-card p-3 mb-3 d-flex align-items-center justify-content-between" style="cursor:pointer;" onclick="simularLlamada('${c.nombre}')">
            <div class="d-flex align-items-center gap-3">
                <div style="width:50px;height:50px;border-radius:50%;background:var(--primary-light);display:flex;align-items:center;justify-content:center;">
                    <i class="bi bi-person-fill" style="font-size:1.3rem;color:var(--primary);"></i>
                </div>
                <div>
                    <h6 class="mb-0 fw-bold">${c.nombre}</h6>
                    <small class="text-muted">${c.relacion} · ${c.telefono}</small>
                </div>
            </div>
            <i class="bi bi-telephone-fill" style="font-size:1.3rem;color:var(--primary);"></i>
        </div>
    `).join('');
}

function simularLlamada(nombre) {
    const overlay = document.getElementById('modalLlamada');
    document.getElementById('llamadaNombre').textContent = nombre;
    overlay.classList.add('active');
}

function cerrarLlamada() {
    document.getElementById('modalLlamada').classList.remove('active');
}

function llamarEmergencias() {
    simularLlamada('911 - Emergencias');
}

// ============ REPORTES / ESTADÍSTICAS ============
function initReportes() {
    const user = requireAuth();
    if (!user) return;

    const vitales = (DB.get('vitales') || []).filter(v => v.userId === user.id);
    const puntuaciones = (DB.get('puntuaciones') || []).filter(p => p.userId === user.id);
    const meds = (DB.get('medicamentos') || []).filter(m => m.userId === user.id && m.activo);
    const tomas = (DB.get('tomas') || []).filter(t => t.userId === user.id);

    // Stats cards
    const totalMediciones = vitales.length;
    const promedioSis = vitales.length > 0 ? Math.round(vitales.reduce((s, v) => s + v.sistolica, 0) / vitales.length) : 0;
    const promedioDia = vitales.length > 0 ? Math.round(vitales.reduce((s, v) => s + v.diastolica, 0) / vitales.length) : 0;
    const totalPuntos = puntuaciones.reduce((s, p) => s + p.puntos, 0);
    const adherencia = meds.length > 0 ? Math.round((tomas.filter(t => t.tomada).length / Math.max(meds.length, 1)) * 100) : 0;
    const partidasJugadas = puntuaciones.length;

    setText('repTotalMediciones', totalMediciones);
    setText('repPromedioPresion', `${promedioSis}/${promedioDia}`);
    setText('repTotalPuntos', totalPuntos.toLocaleString());
    setText('repAdherencia', Math.min(adherencia, 100) + '%');
    setText('repPartidas', partidasJugadas);
    setText('repMedicamentos', meds.length);

    // Chart presion
    renderReportChart(vitales);

    // Table scores
    renderTablaScores(puntuaciones);

    // Table vitales completo
    renderTablaVitalesCompleta(vitales);
}

function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function renderReportChart(vitales) {
    const container = document.getElementById('reportChartPresion');
    if (!container) return;

    const data = vitales.slice(0, 14).reverse();
    const maxVal = Math.max(...data.map(v => v.sistolica), 160);

    container.innerHTML = data.map(v => {
        const h = (v.sistolica / maxVal) * 100;
        const d = new Date(v.fecha);
        const label = d.toLocaleDateString('es', { day: 'numeric', month: 'short' });
        const color = v.sistolica >= 140 ? 'var(--danger)' : v.sistolica >= 130 ? 'var(--accent)' : 'var(--primary)';
        return `<div class="vm-chart-bar-item" style="height:${h}%;background:${color};" title="${v.sistolica}/${v.diastolica} mmHg - ${label}">
            <span class="vm-chart-bar-label">${label}</span>
        </div>`;
    }).join('');
}

function renderTablaScores(puntuaciones) {
    const tbody = document.getElementById('tablaScores');
    if (!tbody) return;

    tbody.innerHTML = puntuaciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 10).map(p => `
        <tr>
            <td>${formatDate(p.fecha)}</td>
            <td><span class="vm-badge vm-badge-info">${p.juego}</span></td>
            <td class="fw-bold">${p.puntos}</td>
        </tr>
    `).join('');

    if (puntuaciones.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4">No hay partidas registradas</td></tr>';
    }
}

function renderTablaVitalesCompleta(vitales) {
    const tbody = document.getElementById('tablaVitalesCompleta');
    if (!tbody) return;

    tbody.innerHTML = vitales.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 20).map(v => {
        const estado = getEstadoPresion(v.sistolica, v.diastolica);
        return `<tr>
            <td>${formatDate(v.fecha)}</td>
            <td class="fw-bold">${v.sistolica}</td>
            <td class="fw-bold">${v.diastolica}</td>
            <td>${v.pulso || '-'}</td>
            <td><span class="vm-badge ${estado.class}">${estado.text}</span></td>
        </tr>`;
    }).join('');
}

// ============ LANDING PAGE ============
function initLanding() {
    seedData();
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.vm-navbar');
        if (nav) {
            nav.style.boxShadow = window.scrollY > 50 ? 'var(--shadow)' : 'none';
        }
    });
}

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
    seedData();
    // Auto-detect page and initialize
    const path = window.location.pathname;
    if (path.includes('login')) initLogin();
    else if (path.includes('registro')) initRegistro();
    else if (path.includes('panel')) initPanel();
    else if (path.includes('vitales')) initVitales();
    else if (path.includes('gimnasio')) initGimnasio();
    else if (path.includes('comunidad')) initComunidad();
    else if (path.includes('ayuda')) initAyuda();
    else if (path.includes('medicamentos')) initConfigMedicamentos();
    else if (path.includes('contactos')) initConfigContactos();
    else if (path.includes('perfil')) initConfigPerfil();
    else if (path.includes('reportes')) initReportes();
    else if (path.includes('index') || path.endsWith('/')) initLanding();
});
