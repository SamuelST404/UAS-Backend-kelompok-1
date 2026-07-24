exports.getHomePage = (req, res) => {
    const pageData = {
        title: 'Beranda - Web Node.js Modern',
        path: '/',
        welcomeMessage: 'Selamat Datang di NodeApp',
        features: [
            { 
                title: 'Kinerja Cepat', 
                desc: 'Didukung oleh V8 Engine dari Node.js, memberikan waktu respon yang cepat untuk memuat halaman statis Anda.' 
            },
            { 
                title: 'Desain Modern', 
                desc: 'Menggunakan Vanilla CSS dengan efek glassmorphism, variabel CSS untuk kemudahan pengaturan warna.' 
            },
            { 
                title: 'Data Dinamis', 
                desc: 'Nilai dan teks card ini sekarang dikirim langsung dari Page Controller ke dalam Presentation File (View) menggunakan EJS.' 
            }
        ]
    };
    res.render('index', pageData);
};

exports.getAboutPage = (req, res) => {
    res.render('about', { 
        title: 'Tentang Kami - Web Node.js Modern',
        path: '/about',
        heading: 'Tentang Kami',
        subheading: 'Kami berdedikasi untuk menciptakan pengalaman web yang mulus dan memukau.'
    });
};

exports.getContactPage = (req, res) => {
    res.render('contact', { 
        title: 'Kontak - Web Node.js Modern',
        path: '/contact',
        heading: 'Hubungi Kami',
        subheading: 'Punya pertanyaan atau ingin berkolaborasi? Jangan ragu untuk meninggalkan pesan.'
    });
};


exports.getHalamanBaru = (req, res) => {
    res.render('contact', { 
        title: 'Kontak - Web Node.js Modern',
        path: '/contact',
        heading: 'Hubungi Kami',
        subheading: 'Punya pertanyaan atau ingin berkolaborasi? Jangan ragu untuk meninggalkan pesan.'
    });
};

exports.getLoginPage = (req, res) => {
    res.render('login', {
        title: 'Login - Web Node.js Modern',
        path: '/login'
    });
};

exports.getDashboardPage = (req, res) => {
    res.render('dashboard', {
        title: 'Dashboard - Web Node.js Modern',
        path: '/dashboard'
    });
};

exports.getUsersPage = (req, res) => {
    res.render('users', {
        title: 'Manajemen Pengguna - NodeApp BO',
        path: '/users'
    });
};

exports.getKategoriPage = (req, res) => {
    res.render('kategori', {
        title: 'Kategori - NodeApp BO',
        path: '/kategori'
    });
};

exports.getProductPage = (req, res) => {
    res.render('product', {
        title: 'Product - NodeApp BO',
        path: '/product'
    });
};

exports.getCustomerPage = (req, res) => {
    res.render('customer', {
        title: 'Customer - NodeApp BO',
        path: '/customer'
    });
};

exports.getSupplierPage = (req, res) => {
    res.render('supplier', {
        title: 'Supplier - NodeApp BO',
        path: '/supplier'
    });
};

exports.getLogout = (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
};

const axios = require('axios');

exports.postLogin = async (req, res) => {
    const { username, password } = req.body;
    try {
        const response = await axios.post('http://localhost:3200/api/users/login', {
            email: username, 
            password: password
        });
        
        const data = response.data;
        
        // Axios throws an error for status codes outside the 2xx range, so if we reach here, it's successful.
        res.cookie('token', data.token, { httpOnly: true, maxAge: 3600000 }); // Berlaku 1 Jam
        return res.json({ token: data.token, username, role: data.role, nama: data.nama });

    } catch (err) {
        if (err.response) {
            return res.status(err.response.status).json({ error: err.response.data.error || 'Login failed' });
        }
        console.error(err);
        return res.status(500).json({ error: 'Terjadi kesalahan pada server backend' });
    }
};