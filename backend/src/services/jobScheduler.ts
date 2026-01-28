import cron from 'node-cron';
import { supabase } from '../database/supabaseClient'; // We need a backend supabase client!

// Mock analysis for demo
async function runPatternAnalysis() {
    console.log('[Job] Starting Pattern Analysis...');
    const { data: bins } = await supabase.from('bins').select('*');

    if (!bins) return;

    for (const bin of bins) {
        // Simple logic: if capacity < 240, mark as 'residential', else 'commercial' (mock)
        // Real logic would analyze 'collections' history
        const archetype = bin.capacity_liters < 500 ? 'steady_residential' : 'weekday_heavy';

        await supabase.from('bin_archetypes').upsert({
            bin_id: bin.bin_id,
            archetype: archetype,
            confidence_score: 0.85,
            last_updated: new Date().toISOString()
        });
    }
    console.log('[Job] Pattern Analysis Complete');
}

async function runRouteOptimization() {
    console.log('[Job] Starting Route Optimization...');
    // logic to create routes for bins > 70% fill
    const { data: highFillBins } = await supabase
        .from('predictions') // changing to predictions table
        .select('bin_id, predicted_fill_level')
        .gt('predicted_fill_level', 70);

    // For demo, just create a dummy route
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const routeDate = tomorrow.toISOString().split('T')[0];
    const routeId = `ROUTE_${routeDate}`;

    await supabase.from('routes').upsert({
        route_id: routeId,
        route_date: routeDate,
        priority: 'high',
        status: 'pending',
        bins_count: highFillBins?.length || 0
    });

    console.log('[Job] Route Optimization Complete');
}

async function runAlertGeneration() {
    console.log('[Job] Checking for Alerts...');
    // Check for critical levels
}

export const startJobs = () => {
    console.log('Initializing Background Jobs...');

    // Run every minute for demo purposes (real world: every 6h)
    cron.schedule('*/5 * * * *', runPatternAnalysis);

    // Run every 2 minutes for route opt (real world: 4 AM)
    cron.schedule('*/2 * * * *', runRouteOptimization);

    console.log('Background Jobs Scheduled');

    // Run once on startup
    // runPatternAnalysis();
};
