require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ app: 'NutriTrack API', status: 'running' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/foods', require('./routes/foods'));
app.use('/api/meals', require('./routes/meals'));
app.use('/api/summary', require('./routes/summary'));

const PORT = process.env.PORT || 3000;
// 0.0.0.0 so that the phone on the same WiFi can reach the server
app.listen(PORT, '0.0.0.0', () => console.log(`NutriTrack API running on port ${PORT}`));
