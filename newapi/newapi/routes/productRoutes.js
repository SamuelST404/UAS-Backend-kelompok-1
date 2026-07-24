const express = require('express')
const router = express.Router()
const db = require('../db')

// GET semua product
router.get('/', (req, res) => {
  db.all('SELECT * FROM products', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'Get all Products',
      data: rows
    });
  });
});

// GET user by id
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({
      message: `Get Product with id ${id}`,
      data: row
    });
  });
});

// POST tambah product
router.post('/', (req, res) => {
  const { kode_barang, name, price, stock } = req.body;
  
  if (!name || !price) {
    return res.status(400).json({ error: 'Kode Barang, Name and Price are required' });
  }

  db.run('INSERT INTO products (kode_barang, name, price, stock) VALUES (?, ?, ?, ?)', [kode_barang, name, price, stock || 0], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Kode Barang already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    res.status(201).json({
      message: 'Product created',
      data: {
        id: this.lastID,
        kode_barang,
        name,
        price,
        stock: stock || 0
      }
    });
  });
});

// PUT update product
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const { kode_barang, name, price, stock } = req.body;
  
  if (!name || !price) {
    return res.status(400).json({ error: 'Name and price are required' });
  }

  db.run('UPDATE products SET kode_barang = ?, name = ?, price = ?, stock = ? WHERE id = ?', [kode_barang, name, price, stock || 0, id], function(err) {
    if (err) {
       if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Kode Barang already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      message: `Product ${id} updated`,
      data: { id: Number(id), kode_barang, name, price, stock: stock || 0 }
    });
  });
});

// DELETE user
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM products WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      message: `Product ${id} deleted`
    });
  });
});

module.exports = router