const express = require('express')
const router = express.Router()
const db = require('../db')

// GET semua customer
router.get('/', (req, res) => {
  db.all('SELECT * FROM customers', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'Get all Customers',
      data: rows
    });
  });
});

// GET customer by id
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json({
      message: `Get Customer with id ${id}`,
      data: row
    });
  });
});

// POST tambah customer
router.post('/', (req, res) => {
  const { kode_customer, nama_customer, alamat, telepon } = req.body;

  if (!kode_customer || !nama_customer) {
    return res.status(400).json({ error: 'Kode Customer and Nama Customer are required' });
  }

  db.run(
    'INSERT INTO customers (kode_customer, nama_customer, alamat, telepon) VALUES (?, ?, ?, ?)',
    [kode_customer, nama_customer, alamat || null, telepon || null],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Kode Customer already exists' });
        }
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: 'Customer created',
        data: { id: this.lastID, kode_customer, nama_customer, alamat, telepon }
      });
    }
  );
});

// PUT update customer
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const { kode_customer, nama_customer, alamat, telepon } = req.body;

  if (!kode_customer || !nama_customer) {
    return res.status(400).json({ error: 'Kode Customer and Nama Customer are required' });
  }

  db.run(
    'UPDATE customers SET kode_customer = ?, nama_customer = ?, alamat = ?, telepon = ? WHERE id = ?',
    [kode_customer, nama_customer, alamat || null, telepon || null, id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Kode Customer already exists' });
        }
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Customer not found' });
      }

      res.json({
        message: `Customer ${id} updated`,
        data: { id: Number(id), kode_customer, nama_customer, alamat, telepon }
      });
    }
  );
});

// DELETE customer
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM customers WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({
      message: `Customer ${id} deleted`
    });
  });
});

module.exports = router
