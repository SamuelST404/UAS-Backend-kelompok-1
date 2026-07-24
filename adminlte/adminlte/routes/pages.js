const express = require('express');
const router = express.Router();

// Import controller
const pageController = require('../controllers/pageController');

// Middleware Cek Auth via Cookie
const checkAuth = (req, res, next) => {
    if (!req.cookies.token) {
        return res.redirect('/login');
    }
    next();
};

// Middleware redirect jika sudah login
const redirectIfAuth = (req, res, next) => {
    if (req.cookies.token) {
        return res.redirect('/dashboard');
    }
    next();
};

router.get('/', pageController.getHomePage);
router.get('/about', pageController.getAboutPage);
router.get('/contact', pageController.getContactPage);
router.get('/halamanbaru', pageController.getHalamanBaru);
router.get('/login', redirectIfAuth, pageController.getLoginPage);
router.post('/login', pageController.postLogin);
router.get('/dashboard', checkAuth, pageController.getDashboardPage);
router.get('/users', checkAuth, pageController.getUsersPage);
router.get('/kategori', checkAuth, pageController.getKategoriPage);
router.get('/product', checkAuth, pageController.getProductPage);
router.get('/customer', checkAuth, pageController.getCustomerPage);
router.get('/supplier', checkAuth, pageController.getSupplierPage);
router.get('/logout', checkAuth,  pageController.getLogout);

module.exports = router;

