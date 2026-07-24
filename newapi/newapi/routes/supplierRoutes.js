const express = require('express')
const router = express.Router()
const db = require('../db')

// GET semua supplier
router.get('/', (req, res) => {
  db.all('SELECT * FROM suppliers', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'Get all Suppliers',
      data: rows
    });
  });
});

// GET supplier by id
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM suppliers WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    res.json({
      message: `Get Supplier with id ${id}`,
      data: row
    });
  });
});

// POST tambah supplier
router.post('/', (req, res) => {
  const { kode_supplier, nama_supplier, alamat, telepon } = req.body;

  if (!kode_supplier || !nama_supplier) {
    return res.status(400).json({ error: 'Kode Supplier and Nama Supplier are required' });
  }

  db.run(
    'INSERT INTO suppliers (kode_supplier, nama_supplier, alamat, telepon) VALUES (?, ?, ?, ?)',
    [kode_supplier, nama_supplier, alamat || null, telepon || null],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Kode Supplier already exists' });
        }
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: 'Supplier created',
        data: { id: this.lastID, kode_supplier, nama_supplier, alamat, telepon }
      });
    }
  );
});

// PUT update supplier
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const { kode_supplier, nama_supplier, alamat, telepon } = req.body;

  if (!kode_supplier || !nama_supplier) {
    return res.status(400).json({ error: 'Kode Supplier and Nama Supplier are required' });
  }

  db.run(
    'UPDATE suppliers SET kode_supplier = ?, nama_supplier = ?, alamat = ?, telepon = ? WHERE id = ?',
    [kode_supplier, nama_supplier, alamat || null, telepon || null, id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Kode Supplier already exists' });
        }
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Supplier not found' });
      }

      res.json({
        message: `Supplier ${id} updated`,
        data: { id: Number(id), kode_supplier, nama_supplier, alamat, telepon }
      });
    }
  );
});

// DELETE supplier
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM suppliers WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    res.json({
      message: `Supplier ${id} deleted`
    });
  });
});

module.exports = router
