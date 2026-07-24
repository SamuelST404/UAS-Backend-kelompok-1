const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

// Lokasi file database
const dbPath = path.resolve(__dirname, 'database.db');

// Inisialisasi koneksi database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initializeTables();
  }
});

// Daftar akun default: 1 admin + 6 anggota kelompok (username, password, role, nama)
const DEFAULT_USERS = [
  ['admin', 'admin123', 'admin', 'Administrator'],
  ['zafar', '2344120', 'user', 'Zafar'],
  ['samuel', '2344068', 'user', 'Samuel'],
  ['najwa', '2344080', 'user', 'Najwa'],
  ['kevin', '2344029', 'user', 'Kevin'],
  ['alivia', '2344085', 'user', 'Alivia'],
  ['naufal', '2344082', 'user', 'Naufal'],
];

function addColumnIfNotExists(table, columnDef, columnName, callback) {
  db.all(`PRAGMA table_info(${table})`, [], (err, columns) => {
    if (err) return callback(err);
    const exists = columns.some((col) => col.name === columnName);
    if (exists) return callback(null);
    db.run(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`, [], (alterErr) => {
      callback(alterErr);
    });
  });
}

function seedDefaultUsers() {
  DEFAULT_USERS.forEach(([username, password, role, nama]) => {
    db.get('SELECT id FROM users WHERE email = ?', [username], (err, row) => {
      if (err) return console.error('Error checking user:', err.message);
      if (row) return; // sudah ada, skip

      const hashed = bcrypt.hashSync(password, 10);
      db.run(
        'INSERT INTO users (email, password, role, nama) VALUES (?, ?, ?, ?)',
        [username, hashed, role, nama],
        (insertErr) => {
          if (insertErr) console.error(`Error seeding user ${username}:`, insertErr.message);
          else console.log(`Seeded default user: ${username} (${role})`);
        }
      );
    });
  });
}

function initializeTables() {
  db.serialize(() => {
    // Tabel Users
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating users table:', err.message);

      // Tambah kolom role & nama kalau belum ada (untuk database.db lama)
      addColumnIfNotExists('users', "role TEXT NOT NULL DEFAULT 'user'", 'role', () => {
        addColumnIfNotExists('users', 'nama TEXT', 'nama', () => {
          seedDefaultUsers();
        });
      });
    });

    // Tabel Products
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_barang TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating products table:', err.message);
    });

    // Tabel Transactions
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_barang TEXT NOT NULL,
      type TEXT CHECK(type IN ('in', 'out')) NOT NULL,
      qty INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (kode_barang) REFERENCES products(kode_barang)
    )`, (err) => {
      if (err) console.error('Error creating transactions table:', err.message);
    });

    // Tabel Kategori
    db.run(`CREATE TABLE IF NOT EXISTS kategori (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_kategori TEXT UNIQUE NOT NULL,
      nama_kategori TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating kategori table:', err.message);
    });

    // Tabel Customers
    db.run(`CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_customer TEXT UNIQUE NOT NULL,
      nama_customer TEXT NOT NULL,
      alamat TEXT,
      telepon TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating customers table:', err.message);
    });

    // Tabel Suppliers
    db.run(`CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_supplier TEXT UNIQUE NOT NULL,
      nama_supplier TEXT NOT NULL,
      alamat TEXT,
      telepon TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating suppliers table:', err.message);
    });

    console.log('Tables initialized successfully.');
  });
}

module.exports = db;
