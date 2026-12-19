const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

const today = () => new Date().toISOString().slice(0, 10);

// GET /api/summary/daily?date=YYYY-MM-DD  -> dashboard data
router.get('/daily', auth, async (req, res) => {
  const date = req.query.date || today();
  const [[t]] = await db.query(
    `SELECT COALESCE(SUM(m.calories),0) AS calories,
            COALESCE(ROUND(SUM(f.protein*m.quantity_g/100),1),0) AS protein,
            COALESCE(ROUND(SUM(f.carbs*m.quantity_g/100),1),0) AS carbs,
            COALESCE(ROUND(SUM(f.fat*m.quantity_g/100),1),0) AS fat
     FROM meals m JOIN foods f ON f.id = m.food_id
     WHERE m.user_id = ? AND m.log_date = ?`, [req.user.id, date]);
  const [[u]] = await db.query('SELECT daily_goal FROM users WHERE id = ?', [req.user.id]);

  res.json({
    date,
    goal: u.daily_goal,
    consumed: Number(t.calories),
    remaining: u.daily_goal - Number(t.calories),
    protein: Number(t.protein),
    carbs: Number(t.carbs),
    fat: Number(t.fat),
  });
});

// GET /api/summary/weekly  -> last 7 days calories (for charts)
router.get('/weekly', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT log_date AS date, SUM(calories) AS calories
     FROM meals WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY log_date`, [req.user.id]);
  const map = {};
  rows.forEach(r => (map[r.date] = Number(r.calories)));

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, calories: map[key] || 0 });
  }
  const [[u]] = await db.query('SELECT daily_goal FROM users WHERE id = ?', [req.user.id]);
  res.json({ goal: u.daily_goal, days });
});

module.exports = router;
