import express from 'express';
import { env } from './config/env.js';
import { corsMiddleware } from './middleware/cors.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

const app = express();

// Global Middleware
app.use(corsMiddleware);
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));
app.use(
  '/uploads/avatars',
  express.static(env.PROFILE_AVATAR_DIR, {
    dotfiles: 'deny',
    index: false,
    maxAge: '7d',
  })
);

// Root welcome check
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    service: 'RPLearn Backend Service',
    description: 'Aplikasi Pembelajaran Rekayasa Perangkat Lunak',
    documentation: '/api',
  });
});

// Seluruh REST API terpusat di /api
app.use('/api', apiRoutes);

// Error & 404 Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
