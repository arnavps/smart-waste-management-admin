import express from 'express';
import { seedDemoData, clearDemoData } from '../services/demoService';

const router = express.Router();

router.post('/seed', async (req, res) => {
    try {
        const result = await seedDemoData();
        res.json(result);
    } catch (error: any) {
        console.error("Seed API Error:", error);
        res.status(500).json({ error: error.message, details: error });
    }
});

router.post('/reset', async (req, res) => {
    try {
        const result = await clearDemoData();
        res.json(result);
    } catch (error: any) {
        console.error("Reset API Error:", error);
        res.status(500).json({ error: error.message, details: error });
    }
});

export default router;
