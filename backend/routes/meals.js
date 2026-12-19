const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

const TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const today = () => new Date().toISOString().slice(0, 10);

// POST /api/meals   { food_id, meal_type, quantity_g, log_date? }
router.post('/', auth, async (req, res) => {
  try {
    const { food_id, meal_type, quantity_g } = req.body;
    const log_date = req.body.log_date || today();
    const qty = parseFloat(quantity_g);
    if (!food_id || !TYPES.includes(meal_type) || !qty || qty <= 0)
      return res.status(400).json({ message: 'food_id, meal_type (breakfast/lunch/dinner/snack) and quantity_g are required' });

    const [foods] = await db.query('SELECT calories_per_100g FROM foods WHERE id = ?', [food_id]);
    if (!foods.length) return res.status(404).json({ message: 'Food not found' });

    const calories = Math.round(foods[0].calories_per_100g * qty / 100);
    const [r] = await db.query(
      'INSERT INTO meals (user_id, food_id, meal_type, quantity_g, calories, log_date) VALUES (?,?,?,?,?,?)',
      [req.user.id, food_id, meal_type, qty, calories, log_date]);
    res.status(201).json({ id: r.insertId, calories });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/meals?date=2026-12-19  -> that day's meals grouped by type + total
router.get('/', auth, async (req, res) => {
  const date = req.query.date || today();
  const [rows] = await db.query(
    `SELECT m.id, m.meal_type, m.quantity_g, m.calories, m.log_date, f.name AS food_name,
            ROUND(f.protein*m.quantity_g/100,1) AS protein,
            ROUND(f.carbs*m.quantity_g/100,1) AS carbs,
            ROUND(f.fat*m.quantity_g/100,1) AS fat
     FROM meals m JOIN foods f ON f.id = m.food_id
     WHERE m.user_id = ? AND m.log_date = ? ORDER BY m.id`, [req.user.id, date]);

  const grouped = { breakfast: [], lunch: [], dinner: [], snack: [] };
  let total = 0;
  rows.forEach(r => { grouped[r.meal_type].push(r); total += r.calories; });
  res.json({ date, total_calories: total, meals: grouped });
});

// DELETE /api/meals/:id
router.delete('/:id', auth, async (req, res) => {
  const [r] = await db.query('DELETE FROM meals WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Meal not found' });
  res.json({ message: 'Meal deleted' });
});

module.exports = router;
