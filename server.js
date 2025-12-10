const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');


const app = express();
app.use(cors());
app.use(express.json());


// GET /api/items
app.get('/api/items', async (req, res) => {
try {
const [rows] = await pool.query('SELECT * FROM items ORDER BY created_at DESC');
res.json(rows);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Database error' });
}
});


// GET /api/items/:id
app.get('/api/items/:id', async (req, res) => {
try {
const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
res.json(rows[0]);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Database error' });
}
});


// POST /api/items
app.post('/api/items', async (req, res) => {
const { name, description, price } = req.body;
try {
const [result] = await pool.query('INSERT INTO items (name, description, price) VALUES (?, ?, ?)', [name, description, price || 0]);
const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [result.insertId]);
res.status(201).json(rows[0]);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Database error' });
}
});


// PUT /api/items/:id
app.put('/api/items/:id', async (req, res) => {
const { name, description, price } = req.body;
try {
await pool.query('UPDATE items SET name = ?, description = ?, price = ? WHERE id = ?', [name, description, price || 0, req.params.id]);
const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
res.json(rows[0]);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Database error' });
}
});


// DELETE /api/items/:id
app.delete('/api/items/:id', async (req, res) => {
try {
const [result] = await pool.query('DELETE FROM items WHERE id = ?', [req.params.id]);
if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
res.json({ success: true });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Database error' });
}
});


const port = process.env.PORT || 8000;
app.listen(port, () => console.log(`Server listening on port ${port}`));