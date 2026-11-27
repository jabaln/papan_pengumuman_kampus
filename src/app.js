/**
 * src/app.js
 * Inisialisasi Express, middleware global, view engine, dan pendaftaran rute.
 */

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const session = require('express-session');

const env = require('./config/env');
const flashMiddleware = require('./middleware/flash');
const csrfProtection = require('./middleware/csrf');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');

const healthRouter = require('./routes/health');
const publikRouter = require('./routes/publik');
const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');

const app = express();

// Konfigurasi trust proxy bila berjalan di mode production
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Keamanan HTTP Header dengan Helmet (CSP disesuaikan untuk CDN Bootstrap & Bootstrap Icons)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        fontSrc: ["'self'", 'https://cdn.jsdelivr.net'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"]
      }
    }
  })
);

// Body Parser
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Manajemen Sesi di Memori
app.use(
  session({
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 2 * 60 * 60 * 1000, // 2 jam
      secure: 'auto'
    }
  })
);

// Folder Berkas Statis
app.use(express.static(path.join(__dirname, '../public')));

// Pengaturan View Engine EJS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Menyediakan variabel global untuk semua template EJS
app.use((req, res, next) => {
  res.locals.user = req.session && req.session.user ? req.session.user : null;
  res.locals.currentPath = req.path;
  next();
});

// Middleware Notifikasi Flash
app.use(flashMiddleware);

// Middleware Proteksi CSRF (dijalankan setelah session & body parser)
app.use(csrfProtection);

// Pendaftaran Rute
app.use('/health', healthRouter);
app.use('/', publikRouter);
app.use('/', authRouter);
app.use('/admin', adminRouter);

// Handler Halaman 404 dan Kesalahan 500
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;

