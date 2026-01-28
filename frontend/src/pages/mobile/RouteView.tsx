import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { MapPin, Navigation, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RouteView() {
    const [bins, setBins] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRoute = async () => {
            setLoading(true);
            // For MVP, just fetch all bins. Real app would fetch specific route.
            const { data } = await supabase.from('bins').select('*').limit(20);
            if (data) setBins(data);
            setLoading(false);
        };
        fetchRoute();
    }, []);

    return (
        <div className="space-y-4">
            <div className="bg-primary/5 p-4 rounded-lg mb-4">
                <h2 className="font-bold text-lg">Today's Route #101</h2>
                <p className="text-sm text-muted-foreground">18 Bins • 3.2 km • Est. 2h</p>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-3">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: '15%' }}></div>
                </div>
                <p className="text-xs text-right mt-1">3/18 Completed</p>
            </div>

            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Next Stops</h3>

            {loading ? (
                <div className="text-center p-4">Loading route...</div>
            ) : (
                <div className="space-y-3">
                    {bins.map((bin, index) => (
                        <Link to={`/mobile/report/${bin.bin_id}`} key={bin.bin_id} className="block">
                            <Card className="active:scale-[0.98] transition-transform">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex items-start gap-3">
                                        <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <p className="font-bold">{bin.location_name}</p>
                                            <div className="flex items-center text-xs text-muted-foreground mt-1">
                                                <MapPin className="h-3 w-3 mr-1" />
                                                {bin.zone_type}
                                            </div>
                                        </div>
                                    </div>
                                    <Button size="icon" variant="ghost">
                                        <Navigation className="h-5 w-5 text-gray-400" />
                                    </Button>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
