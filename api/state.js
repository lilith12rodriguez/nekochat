// NekoChat: guarda el estado compartido (cuentas, obras, manhwas, soporte)
// en Postgres si existe DATABASE_URL. Sin base, responde local:true y la
// app guarda en el teléfono (modo de respaldo).
let pool = null;
let memory = null;

async function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    const { Pool } = require('pg');
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
      max: 3,
    });
    await pool.query(
      'CREATE TABLE IF NOT EXISTS nekochat_state (id INT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT now())'
    );
  }
  return pool;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const db = await getPool();
    if (req.method === 'GET') {
      if (!db) return res.status(200).json({ local: true, data: memory });
      const r = await db.query('SELECT data FROM nekochat_state WHERE id = 1');
      return res.status(200).json({ local: false, data: r.rows[0] ? r.rows[0].data : null });
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!body || typeof body !== 'object' || !Array.isArray(body.stories)) {
        return res.status(400).json({ error: 'Estado no válido' });
      }
      const size = JSON.stringify(body).length;
      if (size > 4_500_000) return res.status(413).json({ error: 'Demasiado grande: sube manhwas más ligeros' });
      if (!db) { memory = body; return res.status(200).json({ ok: true, local: true }); }
      await db.query(
        'INSERT INTO nekochat_state (id, data, updated_at) VALUES (1, $1::jsonb, now()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()',
        [JSON.stringify(body)]
      );
      return res.status(200).json({ ok: true, local: false });
    }
    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error de base de datos', detail: String(e.message || e) });
  }
};
