import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import { supabase } from "@/lib/supabase";

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = new Icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

interface RouteMapModalProps {
    routeId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RouteMapModal({ routeId, open, onOpenChange }: RouteMapModalProps) {
    const [bins, setBins] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && routeId) {
            fetchRouteBins(routeId);
        } else {
            setBins([]);
        }
    }, [open, routeId]);

    const fetchRouteBins = async (id: string) => {
        setLoading(true);
        try {
            // Join route_bins with bins table
            const { data, error } = await supabase
                .from('route_bins')
                .select(`
                    sequence_order,
                    bins (
                        bin_id,
                        location_name,
                        latitude,
                        longitude
                    )
                `)
                .eq('route_id', id)
                .order('sequence_order', { ascending: true });

            if (error) throw error;

            // Flatten structure
            const formatted = (data || [])
                .map((item: any) => ({
                    order: item.sequence_order,
                    ...item.bins
                }))
                .filter(b => b.latitude && b.longitude);

            setBins(formatted);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Calculate center
    const center: [number, number] = bins.length > 0
        ? [bins[0].latitude, bins[0].longitude]
        : [19.0760, 72.8777]; // Mumbai default

    const polylinePositions = bins.map(b => [b.latitude, b.longitude] as [number, number]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Route Map: {routeId}</DialogTitle>
                    <DialogDescription className="sr-only">
                        Map showing the optimized collection route for truck {routeId}, highlighting scheduled stops.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 rounded-md overflow-hidden border relative">
                    {loading && (
                        <div className="absolute inset-0 bg-background/50 z-50 flex items-center justify-center">
                            Loading Route Path...
                        </div>
                    )}

                    {!loading && (
                        <MapContainer
                            center={center}
                            zoom={13}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                            />

                            {/* Route Path Line */}
                            {polylinePositions.length > 1 && (
                                <Polyline positions={polylinePositions} color="blue" weight={4} opacity={0.7} />
                            )}

                            {/* Bin Markers */}
                            {bins.map((bin) => (
                                <Marker
                                    key={bin.bin_id}
                                    position={[bin.latitude, bin.longitude]}
                                    icon={DefaultIcon}
                                >
                                    <Popup>
                                        <div className="font-bold">Stop #{bin.order}</div>
                                        <div>{bin.bin_id}</div>
                                        <div className="text-sm">{bin.location_name}</div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
