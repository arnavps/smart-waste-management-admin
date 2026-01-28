import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { PredictiveMap } from "@/components/dashboard/PredictiveMap";
import { ArrowUpRight, Truck, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalBins: 0,
        collectionsToday: 0,
        activeAlerts: 0,
        availableTrucks: 5 // Mock for now
    });

    useEffect(() => {
        const fetchStats = async () => {
            const { count: binCount } = await supabase.from('bins').select('*', { count: 'exact', head: true });

            const today = new Date().toISOString().split('T')[0];
            const { count: collectionsCount } = await supabase
                .from('collections')
                .select('*', { count: 'exact', head: true })
                .gte('collected_at', today);

            const { count: alertCount } = await supabase
                .from('alerts')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'active');

            setStats({
                totalBins: binCount || 0,
                collectionsToday: collectionsCount || 0,
                activeAlerts: alertCount || 0,
                availableTrucks: 5
            });
        };

        fetchStats();

        // Subscribe to realtime updates
        const channel = supabase
            .channel('dashboard-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bins' }, () => fetchStats())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'collections' }, () => fetchStats())
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <span className="text-sm text-muted-foreground">Today: {new Date().toLocaleDateString()}</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Bins</CardTitle>
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalBins}</div>
                        <p className="text-xs text-muted-foreground">Active monitoring</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Collections Today</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.collectionsToday}</div>
                        <p className="text-xs text-muted-foreground">+2 from yesterday</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.activeAlerts}</div>
                        <p className="text-xs text-muted-foreground">Requires attention</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fleet Status</CardTitle>
                        <Truck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.availableTrucks}/5</div>
                        <p className="text-xs text-muted-foreground">Trucks available</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Live Fleet Map</CardTitle>
                        <CardDescription>Real-time bin status and truck locations</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2 pr-2">
                        <PredictiveMap />
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>Latest system events</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 text-sm text-muted-foreground">
                            <p>No recent activity received from crews.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
