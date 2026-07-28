import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import missionsRoutes from './routes/missions';
import goalsRoutes from './routes/goals';
import projectsRoutes from './routes/projects';
import tasksRoutes from './routes/tasks';
import habitsRoutes from './routes/habits';
import reviewsRoutes from './routes/reviews';
import analyticsRoutes from './routes/analytics';

const app = express();

app.use(cors({ origin: 'https://psa-ivory.vercel.app', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/missions', missionsRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/habits', habitsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}).catch((err) => {
  console.error('Failed to connect to MongoDB:', err);
  process.exit(1);
});
