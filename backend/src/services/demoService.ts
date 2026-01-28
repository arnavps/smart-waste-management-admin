import { supabase } from '../database/supabaseClient';

// Helper to generate random coordinates around Mumbai
const MUMBAI_LAT = 19.0760;
const MUMBAI_LNG = 72.8777;
const RADIUS = 0.05; // approx 5km

function randomLocation() {
    const lat = MUMBAI_LAT + (Math.random() - 0.5) * RADIUS;
    const lng = MUMBAI_LNG + (Math.random() - 0.5) * RADIUS;
    return { lat, lng };
}

export const clearDemoData = async () => {
    console.log('[Demo] Clearing data...');

    // 1. Delete dependent tables first (Foreign Key Constraints)
    // collections refs bins
    const { error: collError } = await supabase.from('collections').delete().neq('collection_id', 0);
    if (collError) console.error("Error clearing collections:", collError);

    // route_bins refs routes, bins
    const { error: rbError } = await supabase.from('route_bins').delete().neq('route_bin_id', 0);
    if (rbError) console.error("Error clearing route_bins:", rbError);

    // alerts refs bins
    const { error: alertError } = await supabase.from('alerts').delete().neq('alert_id', 0);
    if (alertError) console.error("Error clearing alerts:", alertError);

    // crews (no deps usually, but clean them)
    // Note: crews table deletion might be blocked if other tables ref it (crew_performance, collections).
    // Let's clear crew_performance first if it exists.
    await supabase.from('crew_performance').delete().neq('crew_id', '0');
    // And set crew_id to null in collections if needed, OR just delete collections (which we do above).
    // Now delete crews.
    const { error: crewError } = await supabase.from('crews').delete().neq('crew_id', '0');
    if (crewError) console.error("Error clearing crews:", crewError);

    // predictions refs bins
    const { error: predError } = await supabase.from('predictions').delete().neq('prediction_id', 0);
    if (predError) console.error("Error clearing predictions:", predError);

    // bin_archetypes refs bins
    const { error: arcError } = await supabase.from('bin_archetypes').delete().neq('bin_id', '0');
    if (arcError) console.error("Error clearing bin_archetypes:", arcError);

    // pattern_insights (no FK but clean it)
    const { error: patError } = await supabase.from('pattern_insights').delete().neq('insight_id', 0);
    if (patError) console.error("Error clearing pattern_insights:", patError);

    // system_metrics (no FK but clean it)
    // Note: system_metrics uses date as PK, deleting all rows where total_collections != -1 (safer than neq 0 if metric is 0)
    // actually, just delete all rows.
    const { error: metError } = await supabase.from('system_metrics').delete().neq('total_collections', -1);
    if (metError) console.error("Error clearing system_metrics:", metError);

    // 2. Delete parent tables
    // routes
    const { error: routeError } = await supabase.from('routes').delete().neq('route_id', '0');
    if (routeError) console.error("Error clearing routes:", routeError);

    // bins
    const { error: binError } = await supabase.from('bins').delete().neq('bin_id', '0');
    if (binError) {
        console.error("Error clearing bins:", binError);
        return { success: false, message: `Failed to clear bins: ${binError.message}` };
    }

    console.log('[Demo] Data cleared.');
    return { success: true, message: "Demo data cleared." };
};

export const seedDemoData = async () => {
    // Always clear first to prevent duplicates (ID collision)
    await clearDemoData();

    console.log('[Demo] Seeding data...');

    // 1. Create Bins
    const bins = [];
    for (let i = 1; i <= 50; i++) {
        const loc = randomLocation();
        bins.push({
            bin_id: `BIN-${i.toString().padStart(3, '0')}`, // Explicit ID
            location_name: `Demo Location ${i}, Mumbai`, // schema: location_name
            latitude: loc.lat, // schema: latitude
            longitude: loc.lng, // schema: longitude
            zone_id: `ZONE-${Math.ceil(i / 10)}`, // Mock Zone
            zone_type: Math.random() > 0.5 ? 'residential' : 'commercial',
            capacity_liters: 1100,
            status: Math.random() > 0.9 ? 'maintenance_required' : 'active',
            created_at: new Date().toISOString()
        });
    }

    const { data: insertedBins, error: binError } = await supabase
        .from('bins')
        .insert(bins)
        .select();

    if (binError) {
        console.error('Bin Insert Error:', binError);
        throw binError;
    }
    if (!insertedBins) return { success: false, message: "No bins inserted" };

    // 2. Create History (Collections) for last 30 days
    const collections = [];
    const today = new Date();

    // Distribution: 30 Green (<50), 10 Yellow (51-85), 10 Red (>85)
    // Indexes 0-29: Green (30 bins)
    // Indexes 30-39: Yellow (10 bins)
    // Indexes 40-49: Red (10 bins)

    let binIndex = 0;
    for (const bin of insertedBins) {
        // Determine the target fill category for this bin based on its index
        let targetFillBase; // will add random variance
        if (binIndex < 30) {
            // Green: < 50%
            targetFillBase = Math.floor(Math.random() * 45); // 0-45%
        } else if (binIndex < 40) {
            // Yellow: 51-85%
            targetFillBase = 51 + Math.floor(Math.random() * 30); // 51-81%
        } else {
            // Red: > 85%
            targetFillBase = 86 + Math.floor(Math.random() * 14); // 86-99%
        }
        binIndex++;

        // Generate history with this trend
        for (let j = 0; j < 10; j++) {
            const date = new Date(today);
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));

            // For the LATEST entry (which we want to control), ensure it matches the target.
            // For older entries, we can randomize slightly but keep trend.
            // Simplified: Just use the targetFillBase with slight noise for all mock history
            // to make sure the "current" state (which is one of these) reflects the color we want.

            // To guarantee the MAP sees the latest correct value, we should ideally sort or ensure
            // the 'latest' one inserted has the exact value. 
            // supabase .insert doesn't guarantee order returned, but map queries by date decs.
            // So we just push random entries.

            collections.push({
                bin_id: bin.bin_id,
                collected_at: date.toISOString(),
                fill_level_percent: targetFillBase,
                crew_id: null,
                route_id: null
            });
        }
    }

    const { error: collError } = await supabase.from('collections').insert(collections);
    if (collError) {
        console.error('Collection Insert Error:', collError);
        throw collError;
    }

    // 3. Create Crews
    const crews = [
        { crew_id: 'CRW-001', name: 'Rajesh Kumar', phone: '+91 98765 43210', status: 'active' },
        { crew_id: 'CRW-002', name: 'Sunil Verma', phone: '+91 98765 43211', status: 'active' },
        { crew_id: 'CRW-003', name: 'Amit Singh', phone: '+91 98765 43212', status: 'idle' },
        { crew_id: 'CRW-004', name: 'Vikram Malhotra', phone: '+91 98765 43213', status: 'active' },
        { crew_id: 'CRW-005', name: 'Deepak Sharma', phone: '+91 98765 43214', status: 'active' },
        { crew_id: 'CRW-006', name: 'Priya Patel', phone: '+91 98765 43215', status: 'active' },
        { crew_id: 'CRW-007', name: 'Rahul Deshmukh', phone: '+91 98765 43216', status: 'maintenance' },
        { crew_id: 'CRW-008', name: 'Sanya Mirza', phone: '+91 98765 43217', status: 'idle' }
    ];
    await supabase.from('crews').insert(crews);

    // 4. Create Alerts
    const alerts = [];
    if (insertedBins && insertedBins.length > 0) {
        // Critical Alert
        alerts.push({
            bin_id: insertedBins[0].bin_id,
            alert_type: 'overflow_risk',
            severity: 'critical',
            title: `Overflow Risk: ${insertedBins[0].location_name}`,
            description: 'Bin is 95% full and scheduled pickup is tomorrow. Recommendation: Emergency Dispatch.',
            status: 'active',
            created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString() // 10 mins ago
        });
        // Warning Alert
        alerts.push({
            bin_id: insertedBins[1].bin_id,
            alert_type: 'route_delay',
            severity: 'warning',
            title: 'Route Delay: Truck MH-02-AB-1234',
            description: 'Traffic congestion detected. ETA delayed by 25 mins.',
            status: 'active',
            created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString() // 45 mins ago
        });
        // Info Alert
        alerts.push({
            bin_id: insertedBins[2].bin_id,
            alert_type: 'system_update',
            severity: 'info',
            title: 'System Update',
            description: 'Maintenance scheduled for tonight at 2 AM.',
            status: 'active',
            created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() // 2 hours ago
        });
    }
    await supabase.from('alerts').insert(alerts);

    // 5. Create Demo Routes (Optimized)
    const routeId1 = `DEMO-ROUTE-${Date.now()}`;
    const routeId2 = `DEMO-ROUTE-${Date.now() + 1}`;

    await supabase.from('routes').insert([
        {
            route_id: routeId1,
            route_date: new Date().toISOString().split('T')[0],
            priority: 'high',
            status: 'in_progress',
            bins_count: 10,
            driver_name: 'Vikram Malhotra'
        },
        {
            route_id: routeId2,
            route_date: new Date().toISOString().split('T')[0],
            priority: 'medium',
            status: 'pending',
            bins_count: 8,
            driver_name: 'Deepak Sharma'
        }
    ]);

    // Helper: Nearest Neighbor Sort
    const optimizeRouteOrder = (bins: any[]) => {
        if (bins.length === 0) return [];
        const sorted = [bins[0]];
        const remaining = [...bins.slice(1)];

        while (remaining.length > 0) {
            const current = sorted[sorted.length - 1];
            let nearestIdx = 0;
            let minDist = Infinity;

            remaining.forEach((b, idx) => {
                const dist = Math.sqrt(
                    Math.pow(b.latitude - current.latitude, 2) +
                    Math.pow(b.longitude - current.longitude, 2)
                );
                if (dist < minDist) {
                    minDist = dist;
                    nearestIdx = idx;
                }
            });

            sorted.push(remaining[nearestIdx]);
            remaining.splice(nearestIdx, 1);
        }
        return sorted;
    };

    // 6. Assign Bins to Routes (Route Bins)
    const routeBins: any[] = [];

    // Identifiy target bins based on index ranges
    // Green: 0-29 (<50%)
    // Yellow: 30-39 (51-85%)
    // Red: 40-49 (>85%)

    const redBins = insertedBins.slice(40, 50);   // 10 bins
    const yellowBins = insertedBins.slice(30, 40); // 10 bins

    // Route 1: Focus on Critical (Red) bins (High Priority)
    const route1Raw = [...redBins];
    const route1Sorted = optimizeRouteOrder(route1Raw);

    route1Sorted.forEach((bin, index) => {
        routeBins.push({
            route_id: routeId1,
            bin_id: bin.bin_id,
            sequence_order: index + 1,
            expected_fill_level: 95, // High fill
            collected: index < 5
        });
    });

    // Route 2: Focus on Yellow bins (Warning)
    const route2Raw = [...yellowBins.slice(0, 8)];
    const route2Sorted = optimizeRouteOrder(route2Raw);

    route2Sorted.forEach((bin, index) => {
        routeBins.push({
            route_id: routeId2,
            bin_id: bin.bin_id,
            sequence_order: index + 1,
            expected_fill_level: 70, // Medium fill
            collected: false
        });
    });

    const { error: rbError } = await supabase.from('route_bins').insert(routeBins);
    if (rbError) {
        console.error('Route Bin Insert Error:', rbError);
    }

    console.log('[Demo] Seeding complete.');
    return { success: true, message: `Created ${bins.length} bins and ${collections.length} collections.` };
};
