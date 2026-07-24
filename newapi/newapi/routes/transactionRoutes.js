const express = require('express');
const router = express.Router();
const db = require('../db');

// POST Transaksi In
router.post('/in', (req, res) => {
  const { kode_barang, qty } = req.body;

  if (!kode_barang || !qty) {
    return res.status(400).json({ error: 'Kode Barang and Qty are required' });
  }

  if (qty <= 0) {
    return res.status(400).json({ error: 'Qty must be greater than 0' });
  }

  db.serialize(() => {
    // Jalankan transaksi database
    db.run('BEGIN TRANSACTION');

    // 1. Cek apakah produk ada
    db.get('SELECT id FROM products WHERE kode_barang = ?', [kode_barang], (err, row) => {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        db.run('ROLLBACK');
        return res.status(404).json({ error: 'Product not found' });
      }

      // 2. Tambah catatan transaksi
      db.run('INSERT INTO transactions (kode_barang, type, qty) VALUES (?, ?, ?)', [kode_barang, 'in', qty], function(err) {
        if (err) {
          db.run('ROLLBACK');
          return res.status(500).json({ error: err.message });
        }

        // 3. Update stok produk
        db.run('UPDATE products SET stock = stock + ? WHERE kode_barang = ?', [qty, kode_barang], function(err) {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: err.message });
          }

          db.run('COMMIT');
          res.status(201).json({
            message: 'Transaction IN successful',
            data: {
              id: this.lastID,
              kode_barang,
              type: 'in',
              qty
            }
          });
        });
      });
    });
  });
});

// POST Transaksi Out
router.post('/out', (req, res) => {
  const { kode_barang, qty } = req.body;

  if (!kode_barang || !qty) {
    return res.status(400).json({ error: 'Kode Barang and Qty are required' });
  }

  if (qty <= 0) {
    return res.status(400).json({ error: 'Qty must be greater than 0' });
  }

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    // 1. Cek stok produk
    db.get('SELECT stock FROM products WHERE kode_barang = ?', [kode_barang], (err, row) => {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        db.run('ROLLBACK');
        return res.status(404).json({ error: 'Product not found' });
      }
      if (row.stock < qty) {
        db.run('ROLLBACK');
        return res.status(400).json({ error: 'Insufficient stock' });
      }

      // 2. Tambah catatan transaksi
      db.run('INSERT INTO transactions (kode_barang, type, qty) VALUES (?, ?, ?)', [kode_barang, 'out', qty], function(err) {
        if (err) {
          db.run('ROLLBACK');
          return res.status(500).json({ error: err.message });
        }

        // 3. Update stok produk
        db.run('UPDATE products SET stock = stock - ? WHERE kode_barang = ?', [qty, kode_barang], function(err) {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: err.message });
          }

          db.run('COMMIT');
          res.status(201).json({
            message: 'Transaction OUT successful',
            data: {
              id: this.lastID,
              kode_barang,
              type: 'out',
              qty
            }
          });
        });
      });
    });
  });
});

// GET semua transaksi (opsional, untuk pengecekan)
router.get('/', (req, res) => {
  db.all('SELECT * FROM transactions ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'Get all Transactions',
      data: rows
    });
  });
});

module.exports = router;
