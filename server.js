require('dotenv').config();

function sembrarEjemplos(fake) {
  const por = 'Laboratorio Local · Laboratorio';
  const en = '2026-11-30T09:00:00.000Z';
  const base = { activo: true, creadoPor: por, creadoEn: en, actualizadoPor: '', actualizadoEn: null };
  const equipos = [
    { codigo: 'MED-001', nombre: 'Balanza Moretti', planta: 'Luján', sector: 'Laboratorio', marcaModelo: 'Moretti M-30', numeroSerie: 'SER-001', rango: '0 a 30 kg', resolucion: '1 g', tolerancia: 0.1, estado: 'en uso', pruebas: ['Peso'] },
    { codigo: 'MED-002', nombre: 'Balanza UTEST', planta: 'Luján', sector: 'Laboratorio', marcaModelo: 'UTW-600', numeroSerie: 'SER-002', rango: '0 a 600 g', resolucion: '0,1 g', tolerancia: 0.1, estado: 'en uso', pruebas: ['Peso'] },
    { codigo: 'MED-003', nombre: 'Prensa Cosacob', planta: 'Campana', sector: 'Laboratorio', marcaModelo: 'UTC-2000', numeroSerie: 'SER-003', rango: '0 a 2000 kN', resolucion: '1 kN', tolerancia: 0.5, estado: 'en uso', pruebas: ['Presión'] },
    { codigo: 'MED-004', nombre: 'Balanza Casilda', planta: 'Campana', sector: 'Balanza', marcaModelo: 'Casilda B-50', numeroSerie: 'SER-004', rango: '0 a 50 kg', resolucion: '2 g', tolerancia: 0.1, estado: 'en uso', pruebas: ['Peso'] },
    { codigo: 'MED-005', nombre: 'Dosificadora Luján', planta: 'Luján', sector: 'Laboratorio', marcaModelo: 'Dos-200', numeroSerie: 'SER-005', rango: '0 a 200 kg', resolucion: '5 g', tolerancia: 0.2, estado: 'fuera de servicio', pruebas: ['Peso'] }
  ];
  equipos.forEach((e, i) => {
    const id = 'eq-ejemplo-' + (i + 1);
    fake.seed('equiposInstrumentos', id, Object.assign({}, base, e));
    fake.db.collection('equiposInstrumentos').doc(id).collection('auditoria').add({ campo: 'creacion', antes: null, despues: e.codigo, por, en });
  });
  const mantenimientos = [
    { parte: 'mant', codigo: 'MANT-001', equipoId: 'eq-ejemplo-1', equipo: 'Balanza Moretti', tipoMant: 'Calibración', fecha: '2026-11-10', periodicidad: 90, docs: ['calibracion_moretti.pdf'], calibracionExterna: false, laboratorioCalibrador: '', estado: 'Apto' },
    { parte: 'mant', codigo: 'MANT-002', equipoId: 'eq-ejemplo-2', equipo: 'Balanza UTEST', tipoMant: 'Mantenimiento Preventivo', fecha: '2026-11-05', periodicidad: 90, docs: ['preventivo_utest.pdf'], calibracionExterna: false, laboratorioCalibrador: '', estado: 'Apto' },
    { parte: 'mant', codigo: 'MANT-003', equipoId: 'eq-ejemplo-5', equipo: 'Dosificadora Luján', tipoMant: 'Mantenimiento Correctivo', fecha: '2026-11-28', periodicidad: 90, docs: ['correctivo_dosificadora.pdf'], calibracionExterna: false, laboratorioCalibrador: '', falla: 'Dosificación fuera de rango', causa: 'Tornillo de ajuste flojo', accionCorrectiva: 'Ajuste y verificación con pesa patrón', fechaVueltaServicio: '2026-11-28', estado: 'Apto' },
    { parte: 'mant', codigo: 'MANT-004', equipoId: 'eq-ejemplo-3', equipo: 'Prensa Cosacob', tipoMant: 'Chequeo de sensores', fecha: '2026-11-20', periodicidad: 60, docs: ['sensores_cosacob.pdf'], calibracionExterna: false, laboratorioCalibrador: '', estado: 'Apto' },
    { parte: 'mant', codigo: 'MANT-005', equipoId: 'eq-ejemplo-4', equipo: 'Balanza Casilda', tipoMant: 'Calibración', fecha: '2026-11-15', periodicidad: 90, docs: ['calibracion_casilda.pdf'], calibracionExterna: true, laboratorioCalibrador: 'Laboratorio externo SRL', estado: 'Apto' }
  ];
  mantenimientos.forEach((r, i) => {
    const id = 'mant-ejemplo-' + (i + 1);
    fake.seed('eqRegistros', id, Object.assign({}, base, r));
    fake.db.collection('eqRegistros').doc(id).collection('auditoria').add({ campo: 'creacion', antes: null, despues: r.codigo, por, en });
  });
  const pruebas = [
    { parte: 'prueba', codigo: 'PRUEBA-001', equipoId: 'eq-ejemplo-1', equipo: 'Balanza Moretti', prueba: 'Peso', fecha: '2026-11-29', periodicidad: 30, docs: ['peso_moretti.pdf'], resultado: 20.02, referencia: 20, desviacion: 0.02, estado: 'Apto', fueraDeServicio: false, origen: 'pesa patrón' },
    { parte: 'prueba', codigo: 'PRUEBA-002', equipoId: 'eq-ejemplo-2', equipo: 'Balanza UTEST', prueba: 'Peso', fecha: '2026-11-29', periodicidad: 30, docs: ['peso_utest.pdf'], resultado: 9.99, referencia: 10, desviacion: 0.01, estado: 'Apto', fueraDeServicio: false, origen: 'pesa patrón' },
    { parte: 'prueba', codigo: 'PRUEBA-003', equipoId: 'eq-ejemplo-3', equipo: 'Prensa Cosacob', prueba: 'Presión', fecha: '2026-11-28', periodicidad: 30, docs: ['presion_cosacob.pdf'], resultado: 250, referencia: 250, desviacion: 0, estado: 'Apto', fueraDeServicio: false, origen: 'prensa' },
    { parte: 'prueba', codigo: 'PRUEBA-004', equipoId: 'eq-ejemplo-4', equipo: 'Balanza Casilda', prueba: 'Peso', fecha: '2026-11-27', periodicidad: 30, docs: ['peso_casilda.pdf'], resultado: 50.05, referencia: 50, desviacion: 0.05, estado: 'Apto', fueraDeServicio: false, origen: 'pesa patrón' },
    { parte: 'prueba', codigo: 'PRUEBA-005', equipoId: 'eq-ejemplo-5', equipo: 'Dosificadora Luján', prueba: 'Peso', fecha: '2026-11-30', periodicidad: 30, docs: ['peso_dosificadora.pdf'], resultado: 25.8, referencia: 25, desviacion: 0.8, estado: 'No apto', fueraDeServicio: true, origen: 'pesa patrón', accionTomada: 'Recalibrar y verificar con pesa patrón', impactoEnsayos: 'Revisar ensayos del 25/11/2026', afectaProducto: true, noConformidad: 'NC-2026-015' }
  ];
  pruebas.forEach((r, i) => {
    const id = 'prueba-ejemplo-' + (i + 1);
    fake.seed('eqRegistros', id, Object.assign({}, base, r));
    fake.db.collection('eqRegistros').doc(id).collection('auditoria').add({ campo: 'creacion', antes: null, despues: r.codigo, por, en });
  });
}

if (process.env.EI_LOCAL_TEST === 'true') {
  const fbPath = require.resolve('./config/firebase.js');
  const { makeFake } = require('./tests/fake-firestore');
  const fake = makeFake();
  fake.seed('users', 'u-admin', { role: 'Admin', displayName: 'Admin Local', email: 'admin@local.dev', responsable: 'Administración' });
  fake.seed('users', 'u-user', { role: 'Usuario', displayName: 'Laboratorio Local', email: 'user@local.dev', responsable: 'Laboratorio' });
  sembrarEjemplos(fake);
  require.cache[fbPath] = {
    id: fbPath,
    filename: fbPath,
    loaded: true,
    exports: { db: fake.db, admin: fake.admin, auth: fake.auth, clientConfig: { devReadOnly: false, env: 'test', eiLocalTest: true } },
    children: [],
    paths: []
  };
}

const express = require('express');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');

const { loadUser, requireAuth, requireAdminPage } = require('./middleware/auth');
const { devReadOnly } = require('./middleware/dev-readonly');
const authRoutes = require('./routes/auth');
const vehiclesRoutes = require('./routes/vehicles');
const centrosRoutes = require('./routes/centros');
const { cargarObraCompleta, agruparPorSector } = require('./lib/centros-docs');

const adminRoutes = require('./routes/admin');
const cronRoutes = require('./routes/cron');
const informesRoutes = require('./routes/informes');
const descargasRoutes = require('./routes/descargas');
const empleadosRoutes = require('./routes/empleados');
const equiposInstrumentosRoutes = require('./routes/equipos-instrumentos');

const app = express();
const PORT = process.env.PORT || 3000;

/* Version de assets para cache-busting (?v=... en head.ejs).
   Se calcula con el mtime del tema: al guardar el CSS el valor cambia solo,
   asi el navegador nunca sirve una version vieja de themes.css / clock.js. */
app.locals.assetV = (() => {
  try {
    const f = path.join(__dirname, 'public', 'css', 'themes.css');
    return String(Math.floor(fs.statSync(f).mtimeMs));
  } catch (e) {
    return 'dev';
  }
})();

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
const allowedOrigins = [
  'https://falpat-control-de-vehiculos.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin === 'null') return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/.test(origin)) return callback(null, true);
    console.error('[CORS] Rechazado origin:', origin);
    callback(new Error('No permitido por CORS'));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { error: 'Demasiadas solicitudes, intente más tarde' }
});

app.use('/api/', apiLimiter);

if (process.env.DEV_READ_ONLY === 'true') {
  console.log('[DEV] Read-only mode');
  app.use('/api/', devReadOnly);
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('view cache', false);

// Disable cache: static files must always be fresh (prevents stale service.js/HTML)
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use('/titulos', express.static(path.join(__dirname, 'titulo')));
app.use('/documentos', express.static(path.join(__dirname, 'PATENTE')));
app.use('/equipos-instrumentos', express.static(path.join(__dirname, 'Equipos e Instrumentos'), { index: false }));

app.use(loadUser);

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehiclesRoutes);
app.use('/api/centros', centrosRoutes);

app.use('/api/admin', adminRoutes);
app.use('/api/cron', cronRoutes);
app.use('/api/informes', informesRoutes);
app.use('/api/descargas', descargasRoutes);
app.use('/api/empleados', empleadosRoutes);
app.use('/api/equipos-instrumentos', equiposInstrumentosRoutes);

app.get('/login', (req, res) => {
  if (res.locals.currentUser) return res.redirect('/dashboard');
  const error = req.query.error;
  res.render('login', {
    title: 'Iniciar Sesión',
    clientConfig: res.locals.clientConfig,
    currentUser: null,
    currentUserData: null,
    error: error || null
  });
});

app.get('/', (req, res) => res.redirect('/dashboard'));

app.get('/dashboard', requireAuth, (req, res) => {
  res.render('dashboard', {
    title: 'Dashboard',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/vehicles', requireAuth, (req, res) => {
  res.render('vehicles', {
    title: 'Vehículos',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/centros', requireAuth, (req, res) => {
  res.render('centros', {
    title: 'Centros de Trabajo',
    page: 'centros',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/empleados', requireAuth, (req, res) => {
  res.render('empleados', {
    title: 'Empleados',
    page: 'empleados',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/centros/:id/carpeta', requireAuth, requireAdminPage, async (req, res) => {
  try {
    const data = await cargarObraCompleta(req.params.id);
    if (!data) return res.status(404).send('Obra no encontrada');

    const { centro, elementos } = data;
    const seccionesBase = agruparPorSector(elementos);

    let cursor = 4;
    const secciones = seccionesBase.map((s, i) => {
      const portada = cursor++;
      const items = s.items.map(e => ({ ...e, folio: cursor++ }));
      return { ...s, numero: i + 1, portada, items, desde: portada, hasta: cursor - 1 };
    });
    const folioActa = cursor++;
    const folioObservaciones = cursor++;
    const totalPaginas = cursor - 1;
    const totalElementos = elementos.length;
    const totalUnidades = elementos.reduce((acc, e) => acc + (Number(e.stock) || 1), 0);

    let logoDataUri = null;
    try {
      const logoPath = path.join(__dirname, 'public', 'images', 'fp3d.png');
      if (fs.existsSync(logoPath)) {
        logoDataUri = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
      }
    } catch (e) { /* logo opcional */ }

    const ahora = new Date();
    res.render('centros-carpeta', {
      title: `Carpeta de Obra — ${centro.nombre}`,
      centro,
      secciones,
      totalElementos,
      totalUnidades,
      totalPaginas,
      folioActa,
      folioObservaciones,
      logoDataUri,
      hoy: ahora.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' }),
      hoyCorto: ahora.toLocaleDateString('es-AR'),
      anio: ahora.getFullYear()
    });
  } catch (e) {
    console.error('centros-carpeta:', e.message);
    res.status(500).send('Error generando la carpeta de obra');
  }
});

app.get('/service', (req, res) => {
  const isMock = (req.query.debug === 'mock' || req.originalUrl.includes('debug=mock'));
  if (isMock && res.locals.mockMode) {
    return res.render('service', {
      title: 'Service',
      page: 'service',
      mockMode: true,
      clientConfig: res.locals.clientConfig,
      currentUser: res.locals.currentUser,
      currentUserData: res.locals.currentUserData
    });
  }
  if (!res.locals.currentUser) return res.redirect('/login');
  res.render('service', {
    title: 'Service',
    page: 'service',
    mockMode: false,
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/equipos-instrumentos', requireAuth, (req, res) => {
  const ud = res.locals.currentUserData || {};
  const eiPerms = {
    rol: ud.role || 'Usuario',
    responsable: ud.responsable || '',
    puedeCatalogo: ud.role === 'Admin' || ['Laboratorio', 'Jefe de planta', 'Asesor técnico'].includes(ud.responsable),
    puedeImportar: ud.role === 'Admin',
    puedeLiberar: ud.role === 'Admin' || ud.responsable === 'Laboratorio'
  };
  res.render('equipos-instrumentos', {
    title: 'Equipos e Instrumentos',
    page: 'equipos-instrumentos',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData,
    eiLocalTest: process.env.EI_LOCAL_TEST === 'true',
    eiPerms
  });
});

app.get('/vehicle/scan', requireAuth, (req, res) => {
  res.render('scanner', {
    title: 'Escanear Veh��culo',
    page: 'scan',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/vehicle/:id', requireAuth, (req, res) => {
  res.render('vehicle-detail', {
    title: 'Detalle del Vehículo',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

const DOC_TIPOS_QR = ['titulo', 'cedula', 'seguro', 'registro', 'vtv', 'dni'];
const DOC_EXT_QR = ['pdf', 'jpg', 'jpeg', 'png'];
function scanDocsCarpeta(patente) {
  const carpeta = path.join(process.cwd(), 'PATENTE', patente);
  const presentes = {};
  if (!fs.existsSync(carpeta)) return presentes;
  fs.readdirSync(carpeta).forEach(nombre => {
    const parsed = path.parse(nombre);
    const base = parsed.name.toLowerCase();
    const ext = parsed.ext.replace('.', '').toLowerCase();
    if (!DOC_TIPOS_QR.includes(base) || !DOC_EXT_QR.includes(ext)) return;
    const actual = presentes[base];
    if (!actual || DOC_EXT_QR.indexOf(ext) < DOC_EXT_QR.indexOf(path.parse(actual.nombre).ext.replace('.', '').toLowerCase())) {
      presentes[base] = { url: `/documentos/${encodeURIComponent(patente)}/${nombre}`, nombre, origen: 'carpeta' };
    }
  });
  return presentes;
}

app.get('/vehicle/:id/qr', async (req, res) => {
  try {
    const { db } = require('./config/firebase');
    const { esDeshabilitado } = require('./lib/utils');
    const doc = await db.collection('vehicles').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).send('Vehículo no encontrado');
    const v = doc.data();
    const deshabilitado = esDeshabilitado(v);
    const patente = (v.patente || '').toUpperCase();
    const docsCarpeta = scanDocsCarpeta(patente);
    const fecha = (d) => d ? (d.toDate ? d.toDate() : new Date(d)) : null;
    const diasRest = (d) => d ? Math.ceil((d - Date.now()) / 86400000) : null;
    const vtvD = fecha(v.vtv && v.vtv.fechaVencimiento);
    const segD = fecha(v.seguro && v.seguro.fechaVencimiento);
    const matD = fecha(v.matafuego && v.matafuego.fechaVto);
    const svcD = fecha(v.proximoServiceFecha);
    const vencimientos = [
      { label: 'VTV', date: vtvD, dias: diasRest(vtvD), sub: '' },
      { label: 'Seguro', date: segD, dias: diasRest(segD), sub: '' },
      { label: 'Service', date: svcD, dias: diasRest(svcD), sub: v.proximoServiceKm ? Number(v.proximoServiceKm).toLocaleString('es-AR') + ' km' : '' },
      { label: 'Matafuego', date: matD, dias: diasRest(matD), sub: '' }
    ].filter(x => x.date || x.sub);
    const [servicesSnap, repuestosSnap] = await Promise.all([
      db.collection('vehicles').doc(req.params.id).collection('services').orderBy('fecha', 'desc').limit(5).get(),
      db.collection('vehicles').doc(req.params.id).collection('repuestos').orderBy('fecha', 'desc').limit(5).get()
    ]);
    const recentServices = servicesSnap.docs.map(d => d.data());
    const recentRepuestos = repuestosSnap.docs.map(d => d.data());
    let currentUserData = null;
    if (res.locals.currentUserData) {
      currentUserData = { role: res.locals.currentUserData.role, displayName: res.locals.currentUserData.displayName };
    }
    res.render('vehicle-qr-public', {
      vehicle: { id: doc.id, ...v },
      recentServices,
      recentRepuestos,
      docsCarpeta,
      vencimientos,
      deshabilitado,
      deshabilitadoMotivo: v.deshabilitadoMotivo || '',
      clientConfig: res.locals.clientConfig,
      currentUserData
    });
  } catch (e) {
    res.status(500).send('Error del servidor');
  }
});

app.get('/vehicle/:id/qr-sticker', requireAuth, async (req, res) => {
  try {
    const { db } = require('./config/firebase');
    const doc = await db.collection('vehicles').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).send('Vehículo no encontrado');
    const v = doc.data();
    const baseUrl = req.protocol + '://' + req.get('host');
    res.render('qr-sticker', {
      vehicle: { id: doc.id, ...v },
      qrUrl: baseUrl + '/vehicle/' + doc.id + '/qr',
      baseUrl
    });
  } catch (e) {
    res.status(500).send('Error del servidor');
  }
});

app.get('/vehicles/qr-stickers-bulk', requireAuth, requireAdminPage, async (req, res) => {
  try {
    const { db } = require('./config/firebase');
    const { esDeshabilitado } = require('./lib/utils');
    const snap = await db.collection('vehicles').orderBy('interno', 'asc').get();
    const baseUrl = req.protocol + '://' + req.get('host');
    // Imprimir el sticker de un vehículo deshabilitado no tiene sentido: no
    // cuenta en ningún informe. (Los QR ya pegados muestran el aviso en la
    // página pública.)
    const vehicles = snap.docs
      .filter(d => !esDeshabilitado(d.data()))
      .map(d => ({
        id: d.id,
        ...d.data(),
        qrUrl: baseUrl + '/vehicle/' + d.id + '/qr'
      }));
    res.render('qr-stickers-bulk', { vehicles, baseUrl });
  } catch (e) {
    res.status(500).send('Error del servidor');
  }
});

app.get('/vehicles/fichas-taller-bulk', requireAuth, requireAdminPage, async (req, res) => {
  try {
    const { db } = require('./config/firebase');
    const { esDeshabilitado } = require('./lib/utils');
    const snap = await db.collection('vehicles').orderBy('interno', 'asc').get();
    const vehicles = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .filter(v => v.estadoGeneral !== 'Baja' && !esDeshabilitado(v));
    res.render('fichas-taller-bulk', { vehicles });
  } catch (e) {
    console.error('fichas-taller-bulk:', e.message);
    res.status(500).send('Error del servidor');
  }
});

const DOC_ORDEN = ['titulo', 'cedula', 'seguro', 'vtv', 'registro', 'dni'];

function toDateFS(v) {
  if (!v) return null;
  if (v.toDate) return v.toDate();
  if (v instanceof Date) return v;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

function parseDesdeParam(s) {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  return new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`);
}

async function cargarVehiculosCarpeta() {
  const { db } = require('./config/firebase');
  const { esDeshabilitado } = require('./lib/utils');
  const snap = await db.collection('vehicles').get();
  // La Carpeta de Documentación es el ÚNICO informe que muestra los vehículos
  // deshabilitados: se incluyen (con leyenda "DESHABILITADO") para que la
  // carpeta física siga completa. Los de estadoGeneral "Baja" no entran.
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    .filter(v => v.estadoGeneral !== 'Baja')
    .sort((a, b) => String(a.interno || '').localeCompare(String(b.interno || ''), 'es', { numeric: true }))
    .map(v => ({ ...v, deshabilitadoFlag: esDeshabilitado(v), docsCarpeta: scanDocsCarpeta(v.patente || '') }));
}

async function leerUltimaGeneracion(db) {
  const cfg = await db.collection('config').doc('carpetaDocs').get().catch(() => null);
  if (!cfg || !cfg.exists) return null;
  return toDateFS(cfg.get('ultimaGeneracion'));
}

function resolverDesde(req, ultimaGen) {
  return parseDesdeParam(req.query.desde) || ultimaGen || null;
}

async function marcarNovedades(vehicles, desde) {
  let cambios = {};
  if (desde) {
    cambios = await require('./lib/github-docs').cambiosDesde(desde.toISOString());
  }
  for (const v of vehicles) {
    const patente = (v.patente || '').toUpperCase();
    const creadoEl = toDateFS(v.createdAt);
    const esVehNuevo = desde ? !!(creadoEl && creadoEl >= desde) : true;
    const tipos = esVehNuevo ? DOC_ORDEN : (cambios[patente] ? [...cambios[patente]] : []);
    v._novedad = !desde || esVehNuevo || tipos.length > 0;
    v._esVehNuevo = esVehNuevo;
    v._tiposNuevos = tipos;
  }
  return cambios;
}

app.get('/vehicles/carpeta-docs/pdf', requireAuth, requireAdminPage, async (req, res) => {
  try {
    const { db } = require('./config/firebase');
    const vehicles = await cargarVehiculosCarpeta();
    const solo = req.query.solo === 'novedades';
    let desde = null;
    let nombreBase = 'carpeta-documentacion';

    if (solo) {
      const ultimaGen = await leerUltimaGeneracion(db);
      desde = resolverDesde(req, ultimaGen);
      if (desde) {
        await marcarNovedades(vehicles, desde);
        vehicles.forEach(v => {
          const permitidos = v._tiposNuevos || [];
          v.docsOrdenados = DOC_ORDEN
            .map(t => ({ tipo: t, doc: v.docsCarpeta[t] }))
            .filter(x => x.doc && x.doc.nombre.toLowerCase().endsWith('.pdf') && permitidos.includes(x.tipo));
        });
        nombreBase = `carpeta-novedades-${desde.toISOString().slice(0, 10)}`;
      } else {
        vehicles.forEach(v => {
          v.docsOrdenados = DOC_ORDEN
            .map(t => ({ tipo: t, doc: v.docsCarpeta[t] }))
            .filter(x => x.doc && x.doc.nombre.toLowerCase().endsWith('.pdf'));
        });
      }
    } else {
      vehicles.forEach(v => {
        v.docsOrdenados = DOC_ORDEN
          .map(t => ({ tipo: t, doc: v.docsCarpeta[t] }))
          .filter(x => x.doc && x.doc.nombre.toLowerCase().endsWith('.pdf'));
      });
    }

    const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
    const out = await PDFDocument.create();
    const font = await out.embedFont(StandardFonts.HelveticaBold);
    const fontNormal = await out.embedFont(StandardFonts.Helvetica);

    for (const v of vehicles) {
      const docsOrdenados = (v.docsOrdenados || []).filter(x => x.doc && x.doc.nombre.toLowerCase().endsWith('.pdf'));
      if (!docsOrdenados.length) continue;

      /* Hoja separadora con los datos del vehículo */
      let sep = out.addPage([595.28, 841.89]); // A4 portrait
      sep.setFont(font);
      sep.setFontSize(24);
      sep.drawText(`${v.interno || ''} — ${(v.patente || '').toUpperCase()}`, { x: 60, y: 730 });
      sep.setFont(fontNormal);
      sep.setFontSize(13);
      let y = 690;
      if (v.deshabilitadoFlag) {
        sep.setFont(font);
        sep.setFontSize(16);
        sep.drawText('VEHICULO DESHABILITADO', { x: 60, y, color: rgb(0.86, 0.15, 0.15) });
        sep.setFont(fontNormal);
        sep.setFontSize(13);
        y -= 26;
      }
      const lineas = [
        [v.marca, v.modelo].filter(Boolean).join(' '),
        v.año ? 'Año: ' + v.año : null,
        v.empresa ? 'Empresa: ' + v.empresa : null,
        docsOrdenados.length + ' documento(s) a continuación'
      ].filter(Boolean);
      for (const l of lineas) {
        sep.drawText(l, { x: 60, y });
        y -= 22;
      }

      /* Unir los PDFs del vehículo en orden fijo */
      for (const { doc } of docsOrdenados) {
        const rutaDoc = path.join(process.cwd(), 'PATENTE', (v.patente || '').toUpperCase(), doc.nombre);
        if (!fs.existsSync(rutaDoc)) continue;
        const bytes = fs.readFileSync(rutaDoc);
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach(p => out.addPage(p));
      }
    }

    const finalBytes = await out.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreBase}-${new Date().toISOString().slice(0, 10)}.pdf"`);
    res.send(Buffer.from(finalBytes));
  } catch (e) {
    console.error('carpeta-docs/pdf:', e.message);
    res.status(500).send('Error generando el PDF');
  }
});

app.post('/vehicles/carpeta-docs/marcar', requireAuth, requireAdminPage, async (req, res) => {
  try {
    if (process.env.DEV_READ_ONLY === 'true') {
      return res.status(400).send('DEV_READ_ONLY activo: no se puede escribir en local. Probá en producción.');
    }
    const { db } = require('./config/firebase');
    await db.collection('config').doc('carpetaDocs').set({
      ultimaGeneracion: new Date(),
      actualizadoEl: new Date()
    }, { merge: true });
    return res.redirect('/vehicles/carpeta-docs?marcado=1');
  } catch (e) {
    console.error('carpeta-docs/marcar:', e.message);
    res.status(500).send('Error al marcar la última impresión');
  }
});

app.get('/vehicles/carpeta-docs', requireAuth, requireAdminPage, async (req, res) => {
  try {
    const { db } = require('./config/firebase');
    const vehicles = await cargarVehiculosCarpeta();
    let logoDataUri = null;
    try {
      const logoPath = path.join(__dirname, 'public', 'images', 'fp3d.png');
      if (fs.existsSync(logoPath)) {
        logoDataUri = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
      }
    } catch (e) { /* logo opcional */ }

    const verTodo = req.query.desde === 'all';
    let desde = null;
    let cambios = {};
    if (verTodo) {
      await marcarNovedades(vehicles, null);
    } else {
      const ultimaGen = await leerUltimaGeneracion(db);
      desde = resolverDesde(req, ultimaGen);
      cambios = await marcarNovedades(vehicles, desde);
    }

    res.render('carpeta-docs', {
      vehicles,
      logoDataUri,
      soloNovedades: !!desde,
      desde: desde ? desde.toLocaleDateString('es-AR') : null,
      desdeISO: desde ? desde.toISOString().slice(0, 10) : null,
      cambios: Object.fromEntries(Object.entries(cambios).map(([k, v]) => [k, [...v]])),
      marcado: req.query.marcado === '1'
    });
  } catch (e) {
    console.error('carpeta-docs:', e.message);
    res.status(500).send('Error del servidor');
  }
});

app.get('/reports', requireAuth, requireAdminPage, (req, res) => {
  res.render('reports', {
    title: 'Reportes',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/admin', requireAuth, requireAdminPage, (req, res) => {
  res.render('admin', {
    title: 'Usuarios',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/informes', requireAuth, requireAdminPage, (req, res) => {
  res.render('informes', {
    title: 'Correos',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.get('/descargas', requireAuth, requireAdminPage, (req, res) => {
  res.render('descargas', {
    title: 'Descargas',
    page: 'descargas',
    clientConfig: res.locals.clientConfig,
    currentUser: res.locals.currentUser,
    currentUserData: res.locals.currentUserData
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Servidor iniciado en puerto ${PORT}`);
    console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
  });
}


