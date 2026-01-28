import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { startJobs } from './services/jobScheduler';

dotenv.config();

import demoRoutes from './routes/demoRoutes';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/demo', demoRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start background jobs
startJobs();

app.listen(port, () => {
    console.log(`[Backend] Server running on port ${port}`);
});
