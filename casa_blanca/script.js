// script.js
let html5QrcodeScanner = null;
let mapInstance = null; // Variable para guardar la instancia del mapa

const hitosData = [
    { 
        id: 1, lat: -33.3185, lng: -71.4083, icono: "fa-landmark", color: "bg-blue-900",
        nombre: "Plaza de Armas", categoria: "Centro histórico", tiempo: "15 min",
        imagen: "img/plaza_de_armas.jpg",
        audioTitulo: "Relato del Pasado Local",
        audioSrc: "audios/plaza_de_armas.mp3",
        descripcion: "Bienvenidos al primer hito. Este punto marca la vocación histórica de Casablanca que conectó Valparaíso y Santiago desde 1864. La Plaza de Armas, fundada en el siglo XVIII, es el epicentro cívico de la ciudad; sus palmeras centenarias y los edificios coloniales componen un paisaje que ha presenciado más de dos siglos de historia local."
    },
    { 
        id: 2, lat: -33.3179, lng: -71.4088, icono: "fa-church", color: "bg-red-500",
        nombre: "Parroquia Santa Bárbara de Casablanca", categoria: "Arquitectura religiosa", tiempo: "10 min",
        imagen: "img/parroquia_casa_blanca.jpg",
        audioTitulo: "Campanas de Fe",
        audioSrc: "audios/parroquia_santa_barbara.mp3",
        descripcion: "La Parroquia Santa Bárbara de Casablanca es un templo católico ubicado en el centro de la comuna. Su presencia forma parte del paisaje urbano y de la historia religiosa local. Verifica horarios de apertura antes de visitarla."
    },
    { 
        id: 3, lat: -33.3197, lng: -71.4103, icono: "fa-landmark", color: "bg-purple-600",
        nombre: "Museo Municipal de Casablanca", categoria: "Historia local", tiempo: "12 min",
        imagen: "img/museo_municipal.jpg",
        audioTitulo: "Memoria de Casablanca",
        audioSrc: "audios/ex_estacion_ferrocarriles.mp3",
        descripcion: "Espacio dedicado a la memoria y al patrimonio local de Casablanca. Consulta sus horarios y exposiciones vigentes antes de planificar la visita."
    },
    { 
        id: 4, lat: -33.3140, lng: -71.4050, icono: "fa-camera", color: "bg-green-600",
        nombre: "Mirador de Casablanca", categoria: "Paisaje del valle", tiempo: "20 min",
        imagen: "img/mirador_casa_blanca.jpg",
        audioTitulo: "Viento y Paisaje",
        audioSrc: "audios/mirador_del_valle.mp3",
        descripcion: "Punto panorámico para observar el valle y su paisaje agrícola. La ubicación exacta y el acceso pueden variar, por lo que conviene confirmar el recorrido antes de salir."
    },
    { 
        id: 5, lat: -33.3210, lng: -71.4070, icono: "fa-water", color: "bg-cyan-600",
        nombre: "Estero Casablanca", categoria: "Naturaleza urbana", tiempo: "15 min",
        imagen: "img/mirador_casa_blanca.jpg",
        audioTitulo: "El paisaje del estero",
        audioSrc: "",
        descripcion: "Curso de agua asociado al paisaje urbano y rural de Casablanca. Es una parada de observación del entorno, no un recinto turístico habilitado: respeta los accesos y evita ingresar a zonas privadas."
    },
    { 
        id: 6, lat: -33.3020, lng: -71.4080, icono: "fa-wine-glass", color: "bg-rose-700",
        nombre: "Viña Casas del Bosque", categoria: "Enoturismo", tiempo: "45 min",
        imagen: "img/mirador_casa_blanca.jpg",
        audioTitulo: "Vinos de clima frío",
        audioSrc: "audios/ruta_ecoturismo_vinedos.mp3",
        descripcion: "Viña y destino de enoturismo del Valle de Casablanca. Sus visitas, degustaciones y horarios deben reservarse o confirmarse directamente con el establecimiento."
    },
    { 
        id: 7, lat: -33.3420, lng: -71.4130, icono: "fa-wine-bottle", color: "bg-amber-600",
        nombre: "Viña Indómita", categoria: "Enoturismo", tiempo: "50 min",
        imagen: "img/vina-indomita.jpg",
        audioTitulo: "La ruta del vino",
        audioSrc: "",
        descripcion: "Bodega del Valle de Casablanca incorporada como punto de interés vitivinícola. Confirma previamente disponibilidad de tours, degustaciones y transporte."
    },
    { 
        id: 8, lat: -33.3500, lng: -71.4100, icono: "fa-seedling", color: "bg-emerald-700",
        nombre: "Viña Veramonte", categoria: "Enoturismo y naturaleza", tiempo: "55 min",
        imagen: "img/mirador_casa_blanca.jpg",
        audioTitulo: "Paisaje vitivinícola",
        audioSrc: "",
        descripcion: "Viña del Valle de Casablanca reconocida por su entorno y propuesta enoturística. Revisa sus canales oficiales antes de la visita para conocer horarios y actividades."
    }
];

function openDetail(id) {
    const hito = hitosData.find(h => h.id === id);
    if (!hito) return;

    document.getElementById('detail-header-title').innerText = `Hito ${id} - ${hito.categoria}`;
    document.getElementById('detail-title').innerText = hito.nombre;
    document.getElementById('detail-image').src = hito.imagen;
    document.getElementById('detail-category').innerText = hito.categoria;
    document.getElementById('detail-time').innerText = hito.tiempo;
    document.getElementById('detail-audio-title').innerText = hito.audioTitulo;
    document.getElementById('detail-description').innerText = hito.descripcion;

    const audio = document.getElementById('audio-player');
    if (audio) {
        audio.pause();
        audio.src = hito.audioSrc || '';
        audio.load();
        document.getElementById('play-icon').className = 'fas fa-play text-xs pl-0.5';
        document.getElementById('audio-progress').style.width = '0%';
        document.getElementById('audio-time').innerText = '00:00 / 00:00';
    }

    navigate('detail');
}

// Función principal de navegación
function navigate(viewName) {
    stopAudio();

    // Si salimos del escáner, lo detenemos para ahorrar batería
    if(html5QrcodeScanner) {
        try { html5QrcodeScanner.clear(); } catch(e) {}
        html5QrcodeScanner = null;
    }

    // Ocultar todas las vistas
    document.querySelectorAll('.view-section').forEach(el => {
        el.classList.add('hidden');
    });

    // Mostrar la vista objetivo
    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) {
        targetView.classList.remove('hidden');
    } else {
        // Fallback al inicio
        document.getElementById('view-home').classList.remove('hidden');
        viewName = 'home';
    }

    // Actualizar estado visual del menú inferior
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active', 'text-blue-900');
        btn.classList.add('text-gray-400');
        // Mantenemos activo el botón 'home' incluso si estamos en el detalle de una ruta
        if(btn.dataset.target === viewName || (viewName === 'detail' && btn.dataset.target === 'home')) {
            btn.classList.add('active', 'text-blue-900');
            btn.classList.remove('text-gray-400');
        }
    });

    // Ocultar la barra de navegación inferior en las pantallas de escáner y detalle
    const nav = document.getElementById('bottom-nav');
    if (nav) {
        if(viewName === 'scanner' || viewName === 'detail') {
            nav.classList.add('hidden');
        } else {
            nav.classList.remove('hidden');
        }
    }

    // Inicializar la cámara si entramos a la vista del escáner
    if(viewName === 'scanner') {
        // Pequeño retraso para permitir que la UI renderice la vista primero
        setTimeout(initScanner, 100);
    }

    // Novedad: Si entramos a la vista del mapa, lo inicializamos o lo redibujamos
    if(viewName === 'map') {
        setTimeout(initMap, 100);
    }
}

function toggleAudio() {
    const audio = document.getElementById('audio-player');
    const playIcon = document.getElementById('play-icon');
    if (!audio || !audio.src) return;

    if (audio.paused) {
        audio.play().catch(() => {
            playIcon.className = 'fas fa-play text-xs pl-0.5';
        });
        playIcon.className = 'fas fa-pause text-xs';
    } else {
        audio.pause();
        playIcon.className = 'fas fa-play text-xs pl-0.5';
    }
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '00:00';
    const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
    const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
}

function stopAudio() {
    const audio = document.getElementById('audio-player');
    if (!audio) return;

    audio.pause();
    const playIcon = document.getElementById('play-icon');
    const progressBar = document.getElementById('audio-progress');
    if (playIcon) playIcon.className = 'fas fa-play text-xs pl-0.5';
    if (progressBar) progressBar.style.width = '0%';
}

function initAudioPlayer() {
    const audio = document.getElementById('audio-player');
    const progressBar = document.getElementById('audio-progress');
    const timeText = document.getElementById('audio-time');
    const playIcon = document.getElementById('play-icon');
    if (!audio || !progressBar || !timeText || !playIcon) return;

    audio.addEventListener('timeupdate', () => {
        const percentage = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
        progressBar.style.width = `${percentage}%`;
        timeText.innerText = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    });

    audio.addEventListener('loadedmetadata', () => {
        timeText.innerText = `00:00 / ${formatTime(audio.duration)}`;
    });

    audio.addEventListener('ended', () => {
        playIcon.className = 'fas fa-play text-xs pl-0.5';
        progressBar.style.width = '0%';
        timeText.innerText = `00:00 / ${formatTime(audio.duration)}`;
    });
}

// Inicialización de la librería html5-qrcode
function initScanner() {
    html5QrcodeScanner = new Html5QrcodeScanner("reader", { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
    }, false);
    
    html5QrcodeScanner.render(
        (decodedText, decodedResult) => { 
            // Éxito al leer QR
            html5QrcodeScanner.clear(); 
            navigate('detail'); 
        },
        (error) => { 
            // Ignorar errores continuos mientras busca el QR
        }
    );
}

// NUEVA FUNCIÓN: Inicializar Mapa Interactivo
function initMap() {
    // Si el mapa ya existe, solo le decimos que reajuste su tamaño al volverse visible
    if (mapInstance) {
        mapInstance.invalidateSize();
        return;
    }

    // Crear el mapa centrado en Casablanca, Chile
    mapInstance = L.map('real-map').setView([-33.3185, -71.4083], 15);

    // Cargar las "baldosas" (imágenes de calles) gratuitas de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(mapInstance);

    hitosData.forEach(hito => {
        const customIcon = L.divIcon({
            className: 'bg-transparent border-none',
            html: `
                <div class="w-8 h-8 rounded-full ${hito.color} text-white shadow-lg flex items-center justify-center border-2 border-white transform transition-transform hover:scale-110">
                    <i class="fas ${hito.icono} text-sm"></i>
                </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });

        L.marker([hito.lat, hito.lng], { icon: customIcon })
            .addTo(mapInstance)
            .bindPopup(`
                <div class="text-center p-1 w-32">
                    <h4 class="font-bold text-gray-800 text-sm mb-2 leading-tight">${hito.nombre}</h4>
                    <button onclick="openDetail(${hito.id})" class="w-full bg-blue-900 text-white px-2 py-1.5 rounded-md text-xs font-semibold hover:bg-blue-800 transition">
                        Ver detalle
                    </button>
                </div>
            `);
    });
}

// Función para simular un escaneo exitoso desde el botón (Demo)
function simulateScan() {
    if(html5QrcodeScanner) {
        try { html5QrcodeScanner.clear(); } catch(e) {}
    }
    
    // Navegar a la pantalla de detalle
    navigate('detail');
    
    // Mostrar el modal de éxito después de medio segundo para efecto visual
    setTimeout(() => {
        showModal('completion-modal');
    }, 500);
}

// Control de ventanas emergentes (Modales)
function showModal(id) {
    const modal = document.getElementById(id);
    if(modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        
        // Agregar animación al contenido
        const content = modal.querySelector('.modal-content');
        if(content) content.classList.add('modal-enter');
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if(modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        
        // Quitar animación
        const content = modal.querySelector('.modal-content');
        if(content) content.classList.remove('modal-enter');
    }
}

// Iniciar aplicación asegurando que estamos en la vista de inicio al cargar
document.addEventListener('DOMContentLoaded', () => {
    initAudioPlayer();
    navigate('home');
});
