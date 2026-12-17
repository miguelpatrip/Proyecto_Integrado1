import { createInterface } from 'node:readline';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const ROLES = ['ADMINISTRADOR', 'PRESTADOR'];
const USUARIOS_DEMO = [
  'admin@ejemplo.cl',
  'recepcion@ejemplo.cl',
  'admin@municipalidadcasablanca.cl',
  'prestador@casablanca.cl',
];

function createSupabaseClient() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Configura SUPABASE_URL y SUPABASE_SECRET_KEY en PortalAdminCasablanca/.env.local.');
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function askSecret(label) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    throw new Error('Ejecuta este comando desde una terminal interactiva para ingresar contraseñas.');
  }

  return new Promise((resolve, reject) => {
    let value = '';
    let finished = false;
    const finish = (error) => {
      if (finished) return;
      finished = true;
      input.removeListener('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\u0003') {
          finish(new Error('Configuración cancelada.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          finish();
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1);
        } else if (character >= ' ') {
          value += character;
        }
      }
    };

    process.stdout.write(label);
    input.setEncoding('utf8');
    input.setRawMode(true);
    input.resume();
    input.on('data', onData);
  });
}

async function getAccountDetails() {
  const readline = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (question) =>
    new Promise((resolve) => readline.question(question, (answer) => resolve(answer.trim())));

  try {
    const adminCorreo = (await ask('Correo del administrador municipal: ')).toLowerCase();
    const adminNombre = await ask('Nombre del administrador municipal: ');
    const prestadorCorreo = (await ask('Correo del prestador local: ')).toLowerCase();
    const prestadorNombre = await ask('Nombre del prestador local: ');
    const rutEstablecimiento = (await ask('RUT del establecimiento activo del prestador: '))
      .replaceAll('.', '')
      .replace(/\s/g, '')
      .toUpperCase();

    for (const [label, correo, nombre] of [
      ['administrador', adminCorreo, adminNombre],
      ['prestador', prestadorCorreo, prestadorNombre],
    ]) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) {
        throw new Error(`El correo del ${label} no es válido.`);
      }
      if (!nombre || nombre.length > 80) {
        throw new Error(`El nombre del ${label} debe tener entre 1 y 80 caracteres.`);
      }
    }

    if (adminCorreo === prestadorCorreo) {
      throw new Error('El administrador y el prestador deben tener correos distintos.');
    }

    return {
      admin: { correo: adminCorreo, nombre: adminNombre, rol: ROLES[0], establecimientoId: null },
      prestador: {
        correo: prestadorCorreo,
        nombre: prestadorNombre,
        rol: ROLES[1],
        rutEstablecimiento,
      },
    };
  } finally {
    readline.close();
  }
}

async function collectPasswords() {
  const passwords = [];
  for (const role of ['administrador municipal', 'prestador local']) {
    const password = await askSecret(`Contraseña nueva para ${role} (mínimo 12 caracteres, entrada oculta): `);
    const confirmation = await askSecret(`Confirma la contraseña de ${role}: `);
    if (password.length < 12) {
      throw new Error(`La contraseña del ${role} debe tener al menos 12 caracteres.`);
    }
    if (password !== confirmation) {
      throw new Error(`Las contraseñas del ${role} no coinciden.`);
    }
    passwords.push(password);
  }
  return passwords;
}

async function configureAccounts() {
  const accounts = await getAccountDetails();
  const passwords = await collectPasswords();
  const supabase = createSupabaseClient();

  const { data: roles, error: rolesError } = await supabase
    .from('roles')
    .select('id, nombre')
    .in('nombre', ROLES);
  if (rolesError) throw new Error(`No se pudieron consultar los roles: ${rolesError.message}`);

  const roleIds = new Map((roles ?? []).map(({ id, nombre }) => [nombre, id]));
  for (const role of ROLES) {
    if (!roleIds.has(role)) throw new Error(`No existe el rol ${role} en la base de datos.`);
  }

  const { data: establishment, error: establishmentError } = await supabase
    .from('establecimientos')
    .select('id')
    .eq('rut', accounts.prestador.rutEstablecimiento)
    .eq('activo', true)
    .maybeSingle();
  if (establishmentError) {
    throw new Error(`No se pudo consultar el establecimiento: ${establishmentError.message}`);
  }
  if (!establishment) {
    throw new Error('No existe un establecimiento activo con ese RUT.');
  }
  accounts.prestador.establecimientoId = establishment.id;

  for (const account of Object.values(accounts)) {
    const { data: existing, error: lookupError } = await supabase
      .from('usuarios')
      .select('id, rol_id')
      .eq('correo', account.correo)
      .maybeSingle();
    if (lookupError) throw new Error(`No se pudo consultar ${account.correo}: ${lookupError.message}`);
    if (existing && existing.rol_id !== roleIds.get(account.rol)) {
      throw new Error(`${account.correo} ya está asociado a otro rol; no se modificó.`);
    }
    account.existingId = existing?.id;
  }

  for (const [index, account] of Object.values(accounts).entries()) {
    const hash = await bcrypt.hash(passwords[index], 12);
    const user = {
      correo: account.correo,
      nombre: account.nombre,
      rol_id: roleIds.get(account.rol),
      establecimiento_id: account.establecimientoId,
      hash_contrasena: hash,
      estado: 'ACTIVO',
    };

    const { error } = account.existingId
      ? await supabase.from('usuarios').update(user).eq('id', account.existingId)
      : await supabase.from('usuarios').insert(user);
    if (error) throw new Error(`No se pudo guardar ${account.correo}: ${error.message}`);
    console.log(`Cuenta ${account.existingId ? 'actualizada' : 'creada'}: ${account.correo} (${account.rol}).`);
  }

  const selectedEmails = Object.values(accounts).map(({ correo }) => correo);
  const obsoleteDemoEmails = USUARIOS_DEMO.filter((email) => !selectedEmails.includes(email));
  if (obsoleteDemoEmails.length > 0) {
    const { error } = await supabase
      .from('usuarios')
      .update({ estado: 'INACTIVO' })
      .in('correo', obsoleteDemoEmails);
    if (error) throw new Error(`No se pudieron desactivar las cuentas de demostración: ${error.message}`);
    console.log('Se desactivaron las cuentas de demostración que no fueron reutilizadas.');
  }
}

configureAccounts().catch((error) => {
  console.error(`No se pudieron configurar las cuentas: ${error.message}`);
  process.exitCode = 1;
});
