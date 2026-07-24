require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const { createProxyMiddleware } = require('http-proxy-middleware');

// Import routes
const pageRoutes = require('./routes/pages');

const app = express();
const PORT = process.env.PORT || 3100;

// Setup Template Engine (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Masking / Proxy untuk /api diarahkan ke backend 3200
app.use('/api', createProxyMiddleware({
    target: 'http://localhost:3200/api',
    changeOrigin: true,
}));

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Middleware melayani file statis dari folder 'public' (CSS, JS, Gambar)
app.use(express.static(path.join(__dirname, 'public')));

// Gunakan route yang telah dipisah
app.use('/', pageRoutes);

// Handle 404
app.use((req, res) => {
    res.status(404).render('404', { title: '404 - Halaman Tidak Ditemukan' });
});

app.listen(PORT, () => {
    console.log(`Server Express berjalan di http://localhost:${PORT}`);
});
