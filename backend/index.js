const express = require('express');
const { pool, initDatabase } = require('./db');

const app = express();
const PORT = 3001;

app.use(express.json());

app.post('/users', async (req, res) => {
  try {
    const { name, email } = req.body;
    
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    
    const [result] = await pool.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email]
    );
    
    res.status(201).json({
      message: 'User created successfully',
      userId: result.insertId,
      name,
      email
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    console.error('Insert Error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/users', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
    res.json({
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Query Error:', error);
    res.status(500).json({ error: 'Failed to retrieve users' });
  }
});

const startServer = async () => {
  await initDatabase();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 POST http://localhost:${PORT}/users`);
    console.log(`📋 GET  http://localhost:${PORT}/users`);
  });
};

startServer();
