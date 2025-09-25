import express from 'express';
import cors from 'cors';
import orderRoutes from './routes/orders';
import { orderService } from './services/orderService';

const app = express();
const PORT = process.env.PORT || 3001;
0
// Export app for unit test
export { app };

// Middleware
app.use(cors({ //handle Cross-Origin Resource Sharing
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes will be added here
app.use('/api', (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Order routes
app.use('/api', orderRoutes);

// 404 handler (must be placed after all routes)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Only start server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n Shutting down gracefully...');
  orderService.cleanup();
  orderService.clearAllOrders();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n Shutting down gracefully...');
  orderService.cleanup();
  orderService.clearAllOrders();
  process.exit(0);
});
