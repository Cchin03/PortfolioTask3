const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Create table if it doesn't exist
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS visits (
      id SERIAL PRIMARY KEY,
      visited_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

// Route — records a visit and shows total count
app.get('/', async (req, res) => {
  try {
    await pool.query('INSERT INTO visits (visited_at) VALUES (NOW())');
    const result = await pool.query('SELECT COUNT(*) FROM visits');
    const count = result.rows[0].count;

    res.send(`
      <h1>Hello from Node.js + PostgreSQL on Render! 🚀</h1>
      <p>Environment: ${process.env.APP_ENV || 'not set'}</p>
      <p>Total visits recorded in database: <strong>${count}</strong></p>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send('Database error: ' + err.message);
  }
});

// Start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});