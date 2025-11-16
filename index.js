// ----------------------------------------------------------------
// Serie 1: Sistema de Registro de Conductores
// ----------------------------------------------------------------

import express from 'express';
import pg from 'pg';
import dotenv from 'dotenv';

// Cargar variables de entorno desde un archivo .env
dotenv.config();

// --- Configuración de la Aplicación Express ---
const app = express();
const port = process.env.PORT || 3000;

// Middleware para parsear JSON en las solicitudes
app.use(express.json());

// --- Configuración de la Conexión a PostgreSQL ---
// Extraemos la configuración de las variables de entorno.
// Es CRÍTICO para la seguridad y para desplegar en servicios como Render.
const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Necesario para conexiones SSL en Render
  }
});

// --- Endpoints de la API ---

// Endpoint de bienvenida para pruebas
app.get('/', (req, res) => {
  res.send('API de Registro de Conductores está en funcionamiento.');
});

/**
 * @endpoint POST /conductores
 * @description Registra un nuevo conductor en la base de datos.
 * @body {nombre, apellido, licencia, telefono}
 */
app.post('/conductores', async (req, res) => {
  const { nombre, apellido, licencia, telefono } = req.body;

  // Validar que los datos necesarios estén presentes
  if (!nombre || !apellido || !licencia) {
    return res.status(400).json({ error: 'Los campos nombre, apellido y licencia son obligatorios.' });
  }

  try {
    const query = `
      INSERT INTO conductores (nombre, apellido, licencia, telefono, fecha_registro)
      VALUES ($1, $2, $3, $4, CURRENT_DATE)
      RETURNING *;
    `;
    const values = [nombre, apellido, licencia, telefono];
    
    const result = await pool.query(query, values);
    
    res.status(201).json({
      mensaje: 'Conductor registrado exitosamente.',
      conductor: result.rows[0]
    });

  } catch (error) {
    // Manejo de errores, como una licencia duplicada (código de error 23505 en PostgreSQL)
    if (error.code === '23505') {
      return res.status(409).json({ error: `La licencia '${licencia}' ya está registrada.` });
    }
    console.error('Error al registrar conductor:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

/**
 * @endpoint GET /conductores
 * @description Enlista todos los conductores registrados.
 */
app.get('/conductores', async (req, res) => {
  try {
    const query = 'SELECT id, nombre, apellido, licencia, telefono, fecha_registro FROM conductores ORDER BY id;';
    const result = await pool.query(query);
    
    res.status(200).json(result.rows);

  } catch (error) {
    console.error('Error al consultar conductores:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

/**
 * @endpoint GET /conductor/:licencia
 * @description Busca y devuelve un conductor por su número de licencia.
 * @param {string} licencia - El número de licencia del conductor.
 */
app.get('/conductor/:licencia', async (req, res) => {
  const { licencia } = req.params;

  try {
    const query = 'SELECT id, nombre, apellido, licencia, telefono, fecha_registro FROM conductores WHERE licencia = $1;';
    const result = await pool.query(query, [licencia]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Conductor no encontrado.' });
    }

    res.status(200).json(result.rows[0]);

  } catch (error) {
    console.error('Error al buscar conductor:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});


// --- Iniciar el Servidor ---
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});
