const express = require('express')
const router = express.Router()
const db = require('../db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'rahasia123'

// GET semua user
router.get('/', (req, res) => {
  db.all('SELECT * FROM users', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'Get all users',
      data: rows
    });
  });
});

// GET user by id
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      message: `Get user with id ${id}`,
      data: row
    });
  });
});

// POST login user
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, nama: user.nama },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.json({
        message: 'Login successful',
        token,
        role: user.role,
        nama: user.nama
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to verify password' });
    }
  });
});

// POST tambah user
router.post('/', async (req, res) => {
  const { email, password, role, nama } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (email, password, role, nama) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, role || 'user', nama || null],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
          message: 'User created',
          data: {
            id: this.lastID,
            email,
            role: role || 'user',
            nama: nama || null
          }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Failed to hash password' });
  }
});

// PUT update user
router.put('/:id', async (req, res) => {
  const id = req.params.id;
  const { email, password, role, nama } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'UPDATE users SET email = ?, password = ?, role = ?, nama = ? WHERE id = ?',
      [email, hashedPassword, role || 'user', nama || null, id],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        res.json({
          message: `User ${id} updated`,
          data: { id: Number(id), email, role: role || 'user', nama: nama || null }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Failed to hash password' });
  }
});

// DELETE user
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: `User ${id} deleted`
    });
  });
});

module.exports = router