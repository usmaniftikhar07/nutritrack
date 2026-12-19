const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/foods?search=roti   -> food catalog + search
router.get('/', auth, async (req, res) => {
  const search = (req.query.search || '').trim();
  const [rows] = search
    ? await db.query('SELECT * FROM foods WHERE name LIKE ? ORDER BY name', [`%${search}%`])
    : await db.query('SELECT * FROM foods ORDER BY name');
  res.json(rows);
});

// GET /api/foods/calculate?food_id=1&quantity=150   -> calorie calculator
router.get('/calculate', auth, async (req, res) => {
  const qty = parseFloat(req.query.quantity);
  if (!req.query.food_id || !qty || qty <= 0) return res.status(400).json({ message: 'food_id and a positive quantity (grams) are required' });
  const [rows] = await db.query('SELECT * FROM foods WHERE id = ?', [req.query.food_id]);
  if (!rows.length) return res.status(404).json({ message: 'Food not found' });
  const f = rows[0];
  const k = qty / 100;
  res.json({
    food: f.name,
    quantity_g: qty,
    calories: Math.round(f.calories_per_100g * k),
    protein: +(f.protein * k).toFixed(1),
    carbs: +(f.carbs * k).toFixed(1),
    fat: +(f.fat * k).toFixed(1),
  });
});

// GET /api/foods/:id
router.get('/:id', auth, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM foods WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Food not found' });
  res.json(rows[0]);
});

// ---------- Admin only ----------
function validFood(b) {
  return b.name && b.calories_per_100g !== undefined && !isNaN(b.calories_per_100g);
}

// POST /api/foods
router.post('/', auth, adminOnly, async (req, res) => {
  const b = req.body;
  if (!validFood(b)) return res.status(400).json({ message: 'name and calories_per_100g are required' });
  const [r] = await db.query(
    'INSERT INTO foods (name, category, calories_per_100g, protein, carbs, fat) VALUES (?,?,?,?,?,?)',
    [b.name, b.category || 'Other', b.calories_per_100g, b.protein || 0, b.carbs || 0, b.fat || 0]);
  res.status(201).json({ id: r.insertId, ...b });
});

// PUT /api/foods/:id
router.put('/:id', auth, adminOnly, async (req, res) => {
  const b = req.body;
  if (!validFood(b)) return res.status(400).json({ message: 'name and calories_per_100g are required' });
  const [r] = await db.query(
    'UPDATE foods SET name=?, category=?, calories_per_100g=?, protein=?, carbs=?, fat=? WHERE id=?',
    [b.name, b.category || 'Other', b.calories_per_100g, b.protein || 0, b.carbs || 0, b.fat || 0, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Food not found' });
  res.json({ message: 'Food updated' });
});

// DELETE /api/foods/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const [r] = await db.query('DELETE FROM foods WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Food not found' });
    res.json({ message: 'Food deleted' });
  } catch (e) {
    res.status(409).json({ message: 'Cannot delete: food is used in meal records' });
  }
});

module.exports = router;
