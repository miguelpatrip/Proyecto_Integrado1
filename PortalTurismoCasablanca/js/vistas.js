const vistasHTML = {
    login: `
        <div class="flex items-center justify-center h-full">
            <div class="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm border-t-4 border-emerald-500">
                <div class="text-center mb-6">
                    <div class="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl shadow-inner"><i class="fa-solid fa-shield-halved"></i></div>
                    <h2 class="text-xl font-bold text-slate-800">Acceso Seguro</h2>
                    <p class="text-xs text-slate-500">Módulo Administrativo Casablanca</p>
                </div>
                <form id="form-login" class="space-y-4">
                    <div><label class="block text-sm font-medium text-slate-700">Usuario</label><input type="text" id="login-user" class="w-full border rounded-lg p-2 mt-1 focus:ring-2 focus:ring-emerald-500 outline-none" required placeholder="admin"></div>
                    <div><label class="block text-sm font-medium text-slate-700">Contraseña</label><input type="password" id="login-pass" class="w-full border rounded-lg p-2 mt-1 focus:ring-2 focus:ring-emerald-500 outline-none" required placeholder="admin123"></div>
                    <button type="submit" class="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors">Iniciar Sesión</button>
                </form>
                <div id="login-error" class="hidden mt-4 text-red-600 text-sm text-center bg-red-50 p-2 rounded border border-red-200"><i class="fa-solid fa-circle-exclamation"></i> Credenciales incorrectas.</div>
            </div>
        </div>
    `,
    dashboard: `
        <div class="bg-indigo-50 border-l-4 border-indigo-500 p-5 rounded-lg mb-6 shadow-sm">
            <h3 class="text-lg font-bold text-indigo-900 mb-2"><i class="fa-solid fa-circle-info"></i> Panel de Analítica y Fomento</h3>
            <ul class="list-disc ml-5 text-sm text-indigo-800 space-y-1">
                <li><strong>Registro Demográfico:</strong> Formulario de ingreso de datos estadísticos anónimos desde los prestadores.</li>
                <li><strong>Gestor de Rutas:</strong> Panel administrativo para el municipio (Creación de puntos y códigos QR).</li>
            </ul>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-white p-5 rounded-xl shadow-sm border-l-4 border-emerald-500">
                <p class="text-xs text-slate-500 font-bold uppercase">Total Visitantes</p>
                <h3 class="text-2xl font-black text-slate-800 mt-1">18.240</h3>
                <span class="text-xs text-emerald-600 font-semibold">+12% vs mes anterior</span>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
                <p class="text-xs text-slate-500 font-bold uppercase">Gasto Promedio Diario</p>
                <h3 class="text-2xl font-black text-slate-800 mt-1">$65.000</h3>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border-l-4 border-amber-500">
                <p class="text-xs text-slate-500 font-bold uppercase">Motivo Principal</p>
                <h3 class="text-xl font-black text-slate-800 mt-2">Enoturismo</h3>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500">
                <p class="text-xs text-slate-500 font-bold uppercase">Nacionalidad Top</p>
                <h3 class="text-xl font-black text-slate-800 mt-2">Brasil (45%)</h3>
            </div>
        </div>
    `,
    registro: `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- COLUMNA IZQUIERDA: FORMULARIO -->
            <div class="lg:col-span-2 bg-white p-8 rounded-xl shadow-sm border-t-4 border-emerald-500">
                <h3 class="text-xl font-bold mb-4 text-slate-800"><i class="fa-solid fa-clipboard-user text-emerald-500"></i> Ficha Demográfica del Turista</h3>
                
                <!-- AVISO LEGAL REFORZADO -->
                <div class="bg-amber-50 border border-amber-200 p-4 rounded-lg mb-6 flex items-start gap-3 shadow-sm">
                    <i class="fa-solid fa-scale-balanced text-amber-500 text-lg mt-1"></i>
                    <div class="text-sm text-amber-900">
                        <strong class="block mb-1">Aviso Legal: Cumplimiento Ley N° 21.719 (Protección de Datos Anónimos).</strong>
                        Queda estrictamente prohibido solicitar al turista su nombre, RUT, pasaporte o correo electrónico. Esta ficha tiene un fin 100% estadístico para la comuna.
                    </div>
                </div>

                <form id="form-demografico" class="space-y-5">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label class="block text-sm font-medium text-slate-700">País / Ciudad de Procedencia</label>
                            <input type="text" id="reg-pais" placeholder="Ej. Brasil, o Santiago" required class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700">Rango de Edad</label>
                            <select id="reg-edad" required class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
                                <option value="">Seleccione...</option><option>18-25 años</option><option>26-40 años</option><option>41-60 años</option><option>Más de 60 años</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700">Motivo del Viaje</label>
                            <select id="reg-motivo" required class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
                                <option value="">Seleccione...</option>
                                <option>Enoturismo (Visita a Viñas)</option>
                                <option>Turismo Religioso</option>
                                <option>Descanso / Vacaciones</option>
                                <option>Paso / Escala Técnica</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700">Gasto Promedio Estimado (CLP)</label>
                            <input type="number" id="reg-gasto" placeholder="Ej. 45000" required min="0" class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
                        </div>
                    </div>
                    
                    <div class="pt-2 border-t">
                        <label class="block text-sm font-medium text-slate-700">Prestador Turístico (Punto de Registro)</label>
                        <select id="reg-prestador" required class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
                            <option value="">Seleccione su establecimiento...</option>
                            <option>Viña Casas del Bosque</option>
                            <option>Viña Indómita</option>
                            <option>Restaurante Macerado</option>
                            <option>Hotel Boutique Casablanca</option>
                            <option>Punto de Información Municipal</option>
                        </select>
                    </div>

                    <button type="submit" class="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors shadow-md flex items-center justify-center gap-2">
                        <i class="fa-solid fa-cloud-arrow-up"></i> Registrar Ficha Anónima
                    </button>
                </form>
                
                <div id="alerta-exito" class="hidden mt-5 bg-emerald-50 border border-emerald-400 text-emerald-800 px-4 py-3 rounded-lg text-center text-sm font-bold shadow-sm">
                    <i class="fa-regular fa-circle-check"></i> Ficha guardada en la base de datos municipal.
                </div>
            </div>

            <!-- COLUMNA DERECHA: HISTORIAL -->
            <div class="bg-white p-6 rounded-xl shadow-sm h-fit border-t-4 border-slate-800">
                <h3 class="font-bold text-slate-700 border-b pb-3 mb-4 flex items-center gap-2">
                    <i class="fa-solid fa-clock-rotate-left"></i> Registros Recientes
                </h3>
                <div id="historial-registros" class="space-y-3 overflow-y-auto max-h-[500px] pr-2">
                    <!-- Registros inyectados por JS -->
                </div>
            </div>
        </div>
    `,
    crud: `
        <div class="bg-white p-6 rounded-xl shadow-sm border-t-4 border-emerald-500">
            <div class="flex justify-between items-center mb-6">
                <h3 class="font-bold text-slate-700 text-lg"><i class="fa-solid fa-map-location-dot text-emerald-500"></i> Directorio de Atractivos Casablanca</h3>
                <button id="btn-abrir-modal" class="bg-red-600 text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-red-700 shadow-sm transition-colors"><i class="fa-solid fa-plus"></i> Registrar Hito</button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse min-w-max">
                    <thead>
                        <tr class="border-b-2 text-xs font-bold text-slate-500 uppercase bg-slate-50">
                            <th class="py-3 px-4">Lugar y GPS</th>
                            <th class="py-3 px-4">Audioguía</th>
                            <th class="py-3 px-4">Valoración</th>
                            <th class="py-3 px-4">Acciones (Click QR para Maps)</th>
                        </tr>
                    </thead>
                    <tbody class="text-sm text-slate-600" id="tabla-hitos"></tbody>
                </table>
            </div>
        </div>

        <div id="modal-hito" class="hidden fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm transition-opacity">
            <div class="bg-white p-8 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
                <h3 id="titulo-modal" class="font-bold text-xl mb-6 text-slate-800 border-b pb-2">Añadir Lugar</h3>
                <form id="form-hito" class="space-y-4">
                    <input type="hidden" id="hito-id" value="">
                    <div><label class="block text-sm font-medium text-slate-700">Nombre del Lugar</label><input type="text" id="nuevo-nombre" required class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none"></div>
                    <div><label class="block text-sm font-medium text-slate-700">Coordenadas (Lat, Lng)</label><input type="text" id="nuevo-gps" placeholder="-33.3188, -71.4239" required class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 font-mono text-sm focus:ring-2 focus:ring-emerald-500 outline-none"></div>
                    <div class="p-4 bg-slate-50 border border-dashed border-slate-300 rounded-lg">
                        <label class="block text-sm font-medium text-slate-700 mb-2"><i class="fa-solid fa-music text-slate-400"></i> Archivo de Audio (MP3)</label>
                        <input type="file" id="nuevo-audio" accept="audio/*" class="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
                    </div>
                    <div><label class="block text-sm font-medium text-slate-700">Calificación Inicial</label>
                        <select id="nueva-estrellas" class="w-full mt-1 border border-slate-300 rounded-lg p-2.5 text-amber-500 font-bold focus:ring-2 focus:ring-emerald-500 outline-none">
                            <option value="5">★★★★★ 5 Estrellas</option>
                            <option value="4">★★★★☆ 4 Estrellas</option>
                            <option value="3">★★★☆☆ 3 Estrellas</option>
                        </select>
                    </div>
                    <div class="flex justify-end gap-3 mt-6 pt-4 border-t">
                        <button type="button" id="btn-cerrar-modal" class="px-5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancelar</button>
                        <button type="submit" class="px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 shadow-md transition-colors">Guardar Hito</button>
                    </div>
                </form>
            </div>
        </div>
    `
};