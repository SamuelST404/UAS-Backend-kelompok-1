const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Database Initialization
const db = require('./db');

// Routes
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// Products
const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);

// Transactions
const transactionRoutes = require('./routes/transactionRoutes');
app.use('/api/transactions', transactionRoutes);

// Kategori
const kategoriRoutes = require('./routes/kategoriRoutes');
app.use('/api/kategori', kategoriRoutes);

// Customers
const customerRoutes = require('./routes/customerRoutes');
app.use('/api/customers', customerRoutes);

// Suppliers
const supplierRoutes = require('./routes/supplierRoutes');
app.use('/api/suppliers', supplierRoutes);

const PORT = process.env.PORT || 3200;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
