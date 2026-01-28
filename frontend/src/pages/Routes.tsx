import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Map, Navigation, CheckCircle2, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { RouteMapModal } from "@/components/dashboard/RouteMapModal";

export default function RoutesPage() {
    const [routes, setRoutes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

    useEffect(() => {
        fetchRoutes();
    }, []);

    const fetchRoutes = async () => {
        try {
            const { data, error } = await supabase
                .from('routes')
                .select('*')
                .order('route_date', { ascending: false });

            if (error) throw error;

            // Format for UI
            const formatted = (data || []).map((r, i) => ({
                ...r,
                id: r.route_id,
                crew: r.driver_name || 'Unassigned',
                area: 'Mumbai Central', // Mock area
                progress: r.status === 'completed' ? 100 : r.status === 'in_progress' ? 65 : 0,
                bins: r.bins_count || 0,
                issues: 0
            }));

            setRoutes(formatted);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading routes...</div>;

    if (routes.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Route Operations</h1>
                        <p className="text-muted-foreground">Real-time tracking of collection routes.</p>
                    </div>
                    <Button disabled>
                        <Navigation className="mr-2 h-4 w-4" /> Optimize Routes
                    </Button>
                </div>
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg bg-muted/10 text-center">
                    <Map className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Active Routes</h3>
                    <p className="text-muted-foreground max-w-sm">
                        No vehicles are currently dispatched. Load demo data to start routing.
                    </p>
                </div>
            </div>
        );
    }



    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Route Operations</h1>
                    <p className="text-muted-foreground">Real-time tracking of collection routes.</p>
                </div>
                <Button>
                    <Navigation className="mr-2 h-4 w-4" /> Optimize Routes
                </Button>
            </div>

            <div className="grid gap-4">
                {routes.map((route) => (
                    <Card key={route.id} className="overflow-hidden">
                        <div className="flex flex-col md:flex-row">
                            <div className="p-6 flex-1">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold flex items-center gap-2">
                                            {route.id}
                                            {route.issues > 0 && <Badge variant="destructive" className="ml-2">{route.issues} Issues</Badge>}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">{route.area} • Assg: {route.crew}</p>
                                    </div>
                                    <Badge variant={route.status === 'completed' ? 'secondary' : 'default'} className="uppercase">
                                        {route.status.replace('-', ' ')}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-3 gap-4 mb-4">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Map className="h-4 w-4 text-muted-foreground" />
                                        <span>{route.bins} Bins</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span>Est. 4h 30m</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                                        <span>{Math.round((route.progress / 100) * route.bins)} Collected</span>
                                    </div>
                                </div>

                                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${route.status === 'completed' ? 'bg-green-500' : 'bg-primary'} transition-all`}
                                        style={{ width: `${route.progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="bg-muted/30 p-6 md:w-64 border-t md:border-t-0 md:border-l flex flex-col justify-center gap-2">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    onClick={() => setSelectedRouteId(route.id)}
                                >
                                    <Map className="mr-2 h-4 w-4" /> View Map
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <AlertTriangle className="mr-2 h-4 w-4" /> View Issues
                                </Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <RouteMapModal
                routeId={selectedRouteId}
                open={!!selectedRouteId}
                onOpenChange={(open) => !open && setSelectedRouteId(null)}
            />
        </div>
    );
}
