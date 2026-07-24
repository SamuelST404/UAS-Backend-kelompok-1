const express = require('express')
const router = express.Router()
const db = require('../db')

// GET semua kategori
router.get('/', (req, res) => {
  db.all('SELECT * FROM kategori', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'Get all Kategori',
      data: rows
    });
  });
});

// GET kategori by id
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM kategori WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Kategori not found' });
    }
    res.json({
      message: `Get Kategori with id ${id}`,
      data: row
    });
  });
});

// POST tambah kategori
router.post('/', (req, res) => {
  const { kode_kategori, nama_kategori } = req.body;

  if (!kode_kategori || !nama_kategori) {
    return res.status(400).json({ error: 'Kode Kategori and Nama Kategori are required' });
  }

  db.run('INSERT INTO kategori (kode_kategori, nama_kategori) VALUES (?, ?)', [kode_kategori, nama_kategori], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Kode Kategori already exists' });
      }
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: 'Kategori created',
      data: {
        id: this.lastID,
        kode_kategori,
        nama_kategori
      }
    });
  });
});

// PUT update kategori
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const { kode_kategori, nama_kategori } = req.body;

  if (!kode_kategori || !nama_kategori) {
    return res.status(400).json({ error: 'Kode Kategori and Nama Kategori are required' });
  }

  db.run('UPDATE kategori SET kode_kategori = ?, nama_kategori = ? WHERE id = ?', [kode_kategori, nama_kategori, id], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Kode Kategori already exists' });
      }
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Kategori not found' });
    }

    res.json({
      message: `Kategori ${id} updated`,
      data: { id: Number(id), kode_kategori, nama_kategori }
    });
  });
});

// DELETE kategori
router.delete('/:id', (req, res) => {
  const id = req.params.id;

  db.run('DELETE FROM kategori WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Kategori not found' });
    }

    res.json({
      message: `Kategori ${id} deleted`
    });
  });
});

module.exports = router
