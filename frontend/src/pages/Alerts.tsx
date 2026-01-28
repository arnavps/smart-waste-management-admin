import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, Info, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Alerts() {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAlerts();
    }, []);

    const fetchAlerts = async () => {
        try {
            const { data, error } = await supabase
                .from('alerts')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            setAlerts(data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Loading alerts...</div>;
    }

    if (alerts.length === 0) {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight">System Alerts</h1>
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg bg-muted/10 text-center">
                    <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Active Alerts</h3>
                    <p className="text-muted-foreground max-w-sm">
                        Great job! The system is running smoothly.
                        Load demo data to see simulation examples.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">System Alerts</h1>

            <div className="grid gap-4">
                {alerts.map((alert) => (
                    <Card key={alert.alert_id} className={`border-l-4 ${alert.severity === 'critical' ? 'border-l-red-500' :
                            alert.severity === 'warning' ? 'border-l-amber-500' : 'border-l-blue-500'
                        }`}>
                        <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    {alert.severity === 'critical' && <XCircle className="h-5 w-5 text-red-500" />}
                                    {alert.severity === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-500" />}
                                    {alert.severity === 'info' && <Info className="h-5 w-5 text-blue-500" />}
                                    <CardTitle className="text-lg">{alert.title}</CardTitle>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground mb-4">{alert.description}</p>
                            <div className="flex gap-2">
                                <Button size="sm" variant={alert.severity === 'critical' ? 'destructive' : 'outline'}>
                                    {alert.severity === 'critical' ? 'Take Action' : 'View Details'}
                                </Button>
                                <Button size="sm" variant="ghost">Dismiss</Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
