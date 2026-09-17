// Base de datos - Atractivos Turísticos
const datosPorDefecto = [
    { id: 1, nombre: "Plaza de Armas de Casablanca", gps: "-33.3174, -71.4068", audioUrl: null, estrellas: 5 },
    { id: 2, nombre: "Viña Casas del Bosque", gps: "-33.3188, -71.4239", audioUrl: null, estrellas: 5 },
    { id: 3, nombre: "Santuario Purísima de Lo Vásquez", gps: "-33.2625, -71.3789", audioUrl: null, estrellas: 5 },
    { id: 4, nombre: "Viña Indómita (Mirador)", gps: "-33.3541, -71.3219", audioUrl: null, estrellas: 4 }
];

// Base de datos - Historial Demográfico (Mockup inicial)
const registrosPorDefecto = [
    { pais: "Brasil", edad: "41-60 años", motivo: "Enoturismo", gasto: 120000, prestador: "Viña Casas del Bosque", hora: "10:30" },
    { pais: "Santiago", edad: "26-40 años", motivo: "Descanso / Vacaciones", gasto: 45000, prestador: "Restaurante Macerado", hora: "09:15" }
];

let bdHitos = JSON.parse(localStorage.getItem('turismoHitos')) || datosPorDefecto;
let bdRegistros = JSON.parse(localStorage.getItem('turismoRegistros')) || registrosPorDefecto;

function guardarEnMemoria() {
    try {
        localStorage.setItem('turismoHitos', JSON.stringify(bdHitos));
        localStorage.setItem('turismoRegistros', JSON.stringify(bdRegistros));
    } catch (e) {
        alert("Memoria offline al límite. Reduzca el tamaño de los archivos subidos.");
    }
}

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();

    document.getElementById('btn-dashboard').onclick = (e) => { e.preventDefault(); activarBoton('btn-dashboard'); cambiarVista('dashboard', 'Panel Estadístico'); };
    document.getElementById('btn-registro').onclick = (e) => { e.preventDefault(); activarBoton('btn-registro'); cambiarVista('registro', 'Registro Demográfico'); };
    document.getElementById('btn-crud').onclick = (e) => { e.preventDefault(); activarBoton('btn-crud'); cambiarVista('crud', 'Gestor de Atractivos'); };
    
    document.getElementById('btn-logout').onclick = () => {
        localStorage.removeItem('isLoggedIn');
        verificarSesion();
    };
});

function verificarSesion() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const sidebar = document.getElementById('sidebar');
    const header = document.getElementById('header');

    if (isLoggedIn === 'true') {
        sidebar.classList.remove('hidden');
        sidebar.classList.add('md:flex');
        header.classList.remove('hidden');
        header.classList.add('flex');
        activarBoton('btn-dashboard');
        cambiarVista('dashboard', 'Panel Estadístico Municipal');
    } else {
        sidebar.classList.add('hidden');
        sidebar.classList.remove('md:flex');
        header.classList.add('hidden');
        header.classList.remove('flex');
        cambiarVista('login', '');
    }
}

function activarBoton(idActivo) {
    ['btn-dashboard', 'btn-registro', 'btn-crud'].forEach(id => {
        document.getElementById(id).className = id === idActivo 
            ? "flex items-center gap-3 p-3 rounded-lg bg-emerald-600 text-white shadow-md transition-colors" 
            : "flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors";
    });
}

// CONTROLADOR DE VISTAS
function cambiarVista(vista, tituloTexto) {
    document.getElementById('titulo-vista').innerText = tituloTexto;
    document.getElementById('contenido-principal').innerHTML = vistasHTML[vista];

    if (vista === 'login') {
        document.getElementById('form-login').onsubmit = (e) => {
            e.preventDefault();
            const user = document.getElementById('login-user').value;
            const pass = document.getElementById('login-pass').value;
            if (user === 'admin' && pass === 'admin123') {
                localStorage.setItem('isLoggedIn', 'true');
                verificarSesion();
            } else {
                document.getElementById('login-error').classList.remove('hidden');
            }
        };
    }
    else if (vista === 'registro') {
        renderizarHistorial(); // Dibuja el panel derecho

        document.getElementById('form-demografico').onsubmit = (e) => {
            e.preventDefault();
            
            // 1. Extraer los datos ingresados
            const pais = document.getElementById('reg-pais').value;
            const edad = document.getElementById('reg-edad').value;
            const motivo = document.getElementById('reg-motivo').value;
            const gasto = document.getElementById('reg-gasto').value;
            const prestador = document.getElementById('reg-prestador').value;
            
            // 2. Obtener hora actual en formato corto (Ej. 14:30)
            const hora = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

            // 3. Guardar en el arreglo (unshift lo pone al inicio para que se vea arriba)
            bdRegistros.unshift({ pais, edad, motivo, gasto, prestador, hora });
            guardarEnMemoria();

            // 4. Actualizar la UI
            document.getElementById('alerta-exito').classList.remove('hidden');
            e.target.reset(); // Limpia el formulario
            renderizarHistorial(); // Redibuja la lista actualizada
            
            setTimeout(() => document.getElementById('alerta-exito').classList.add('hidden'), 3500);
        };
    } 
    else if (vista === 'crud') {
        renderizarTabla();
        
        document.getElementById('btn-abrir-modal').onclick = () => {
            document.getElementById('titulo-modal').innerText = 'Registrar Nuevo Lugar';
            document.getElementById('form-hito').reset();
            document.getElementById('hito-id').value = '';
            document.getElementById('modal-hito').classList.remove('hidden');
        };
        
        document.getElementById('btn-cerrar-modal').onclick = () => document.getElementById('modal-hito').classList.add('hidden');
        
        document.getElementById('form-hito').onsubmit = (e) => {
            e.preventDefault();
            const gps = document.getElementById('nuevo-gps').value.trim();
            
            // VALIDACIÓN REGEX: Asegura integridad de datos
            const patronGPS = /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/;
            if (!patronGPS.test(gps)) {
                alert("❌ Error de Formato GPS.\nDebe ser: Latitud, Longitud (Ej. -33.3188, -71.4239)");
                document.getElementById('nuevo-gps').focus();
                return;
            }

            const idEdicion = document.getElementById('hito-id').value;
            const nombre = document.getElementById('nuevo-nombre').value;
            const estrellas = parseInt(document.getElementById('nueva-estrellas').value);
            const inputAudio = document.getElementById('nuevo-audio');
            
            if (inputAudio.files.length > 0) {
                const lector = new FileReader();
                lector.onload = e => procesarGuardadoCRUD(idEdicion, nombre, gps, estrellas, e.target.result);
                lector.readAsDataURL(inputAudio.files[0]);
            } else {
                let audioActual = null;
                if (idEdicion) audioActual = bdHitos.find(h => h.id == idEdicion)?.audioUrl;
                procesarGuardadoCRUD(idEdicion, nombre, gps, estrellas, audioActual);
            }
        };
    }
}

// NUEVA FUNCIÓN: Dibuja el panel derecho de la Ficha Demográfica
function renderizarHistorial() {
    const contenedor = document.getElementById('historial-registros');
    if (!contenedor) return;
    
    contenedor.innerHTML = '';
    
    if (bdRegistros.length === 0) {
        contenedor.innerHTML = '<p class="text-sm text-slate-400 italic text-center py-4">No hay registros recientes hoy.</p>';
        return;
    }

    // Mostramos solo los últimos 8 registros para no saturar la pantalla
    const recientes = bdRegistros.slice(0, 8);
    
    recientes.forEach(reg => {
        contenedor.innerHTML += `
            <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-lg hover:border-emerald-300 transition-colors">
                <div class="flex justify-between items-start mb-1.5">
                    <p class="font-bold text-sm text-slate-800"><i class="fa-solid fa-earth-americas text-emerald-500"></i> ${reg.pais}</p>
                    <span class="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold shadow-sm">${reg.hora}</span>
                </div>
                <div class="text-xs text-slate-600 mb-1.5">
                    <span class="bg-white border px-1.5 py-0.5 rounded mr-1">${reg.edad}</span>
                    <span class="bg-white border px-1.5 py-0.5 rounded">Gasto: $${Number(reg.gasto).toLocaleString('es-CL')}</span>
                </div>
                <p class="text-xs text-emerald-700 font-semibold mt-1.5 pt-1.5 border-t border-slate-200"><i class="fa-solid fa-shop"></i> Registrado en: ${reg.prestador}</p>
            </div>
        `;
    });
}

// LOGICA CRUD (Mantenida intacta)
function procesarGuardadoCRUD(idEdicion, nombre, gps, estrellas, audioUrl) {
    if (idEdicion) {
        const index = bdHitos.findIndex(h => h.id == idEdicion);
        if (index !== -1) bdHitos[index] = { ...bdHitos[index], nombre, gps, estrellas, audioUrl };
    } else {
        const nuevoId = bdHitos.length > 0 ? Math.max(...bdHitos.map(h => h.id)) + 1 : 1;
        bdHitos.push({ id: nuevoId, nombre, gps, audioUrl, estrellas });
    }
    
    guardarEnMemoria();
    document.getElementById('modal-hito').classList.add('hidden');
    renderizarTabla();
}

function renderizarTabla() {
    const tbody = document.getElementById('tabla-hitos');
    tbody.innerHTML = '';
    
    bdHitos.forEach(hito => {
        const enlaceMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hito.gps)}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(enlaceMaps)}`;
        const estrellasHtml = '<i class="fa-solid fa-star"></i>'.repeat(hito.estrellas) + '<i class="fa-regular fa-star"></i>'.repeat(5 - hito.estrellas);
        
        const reproductorHtml = hito.audioUrl 
            ? `<audio controls class="h-8 w-44"><source src="${hito.audioUrl}" type="audio/mpeg"></audio>` 
            : `<span class="text-xs text-slate-400 italic bg-slate-100 px-2 py-1 rounded">Sin audio</span>`;
        
        tbody.innerHTML += `
            <tr class="border-b hover:bg-slate-50 transition-colors">
                <td class="py-3 px-4">
                    <p class="font-bold text-slate-800">${hito.nombre}</p>
                    <a href="${enlaceMaps}" target="_blank" class="text-xs font-mono text-blue-600 hover:underline"><i class="fa-solid fa-location-dot text-red-500"></i> ${hito.gps}</a>
                </td>
                <td class="py-3 px-4">${reproductorHtml}</td>
                <td class="py-3 px-4 text-amber-400 text-xs w-28">${estrellasHtml}</td>
                <td class="py-3 px-4 flex items-center gap-4">
                    <a href="${enlaceMaps}" target="_blank">
                        <img src="${qrUrl}" alt="QR" class="w-16 h-16 border bg-white hover:scale-[2.5] origin-right relative z-50 transition-transform shadow-md">
                    </a>
                    <div class="flex flex-col gap-1">
                        <button onclick="abrirEdicion(${hito.id})" class="text-blue-500 bg-blue-50 p-2 rounded hover:bg-blue-100 hover:shadow" title="Editar"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="eliminarHito(${hito.id})" class="text-red-500 bg-red-50 p-2 rounded hover:bg-red-100 hover:shadow" title="Borrar"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    });
}

window.abrirEdicion = function(id) {
    const hito = bdHitos.find(h => h.id === id);
    if(hito) {
        document.getElementById('titulo-modal').innerText = 'Editar Atractivo';
        document.getElementById('hito-id').value = hito.id;
        document.getElementById('nuevo-nombre').value = hito.nombre;
        document.getElementById('nuevo-gps').value = hito.gps;
        document.getElementById('nueva-estrellas').value = hito.estrellas;
        document.getElementById('nuevo-audio').value = ''; 
        document.getElementById('modal-hito').classList.remove('hidden');
    }
};

window.eliminarHito = function(id) {
    if(confirm('¿Seguro que desea eliminar este atractivo permanentemente?')) {
        bdHitos = bdHitos.filter(h => h.id !== id);
        guardarEnMemoria();
        renderizarTabla();
    }
};