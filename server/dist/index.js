import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import blogRoutes from './routes/blog.routes.js';
import commentRoutes from './routes/comment.routes.js';
import adminRoutes from './routes/admin.routes.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
// CORS configuration
app.use(cors({
    origin: '*',
    credentials: true,
}));
// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        app: 'Blogify Platform API',
        timestamp: new Date().toISOString(),
    });
});
// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/admin', adminRoutes);
// Centralized Error Handler
app.use(errorHandler);
// Connect DB and launch server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Blogify Server running on http://localhost:${PORT}`);
    });
});
