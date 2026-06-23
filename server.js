// ─── Core dependencies ──────────────────────────────────────────────────────
require('dotenv').config(); // Must be first — loads .env before any other module reads process.env
const express = require('express');
const cors    = require('cors');

// ─── Internal modules ────────────────────────────────────────────────────────
const connectDB                      = require('./config/db');
const { swaggerUi, swaggerDocument } = require('./config/swagger');

// ─── Route modules ───────────────────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
// Future routes (uncomment as each step is completed):
// const menuRoutes    = require('./routes/menuRoutes');
// const orderRoutes   = require('./routes/orderRoutes');
// const paymentRoutes = require('./routes/paymentRoutes');

// ─── Initialise app ──────────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Connect to MongoDB ──────────────────────────────────────────────────────
connectDB();

// ─── Global middleware ───────────────────────────────────────────────────────
app.use(cors());          // Allow cross-origin requests (Flutter app, Postman, etc.)
app.use(express.json());  // Parse incoming JSON request bodies

// ─── Swagger UI ──────────────────────────────────────────────────────────────
// Visit http://localhost:5000/docs/ to browse the interactive API documentation
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
// app.use('/api/menu',     menuRoutes);
// app.use('/api/orders',   orderRoutes);
// app.use('/api/payments', paymentRoutes);

// ─── Health-check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status:    'OK',
    message:   'Fuoco App API is running',
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});

// ─── Global error handler ────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    status:  'error',
    message: err.message || 'Internal Server Error',
  });
});

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Fuoco App API running on   http://localhost:${PORT}`);
  console.log(`📚  Swagger docs available at  http://localhost:${PORT}/docs/`);
});
