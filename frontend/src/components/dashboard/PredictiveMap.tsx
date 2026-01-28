import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// Fix for default marker icon in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = new Icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

export function PredictiveMap() {
    const [bins, setBins] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            // Fetch bins
            const { data: binsData } = await supabase.from('bins').select('*');

            // Fetch latest collections to determine status
            const { data: collectionsData } = await supabase
                .from('collections')
                .select('bin_id, fill_level_percent, collected_at')
                .order('collected_at', { ascending: false });

            // Map latest fill to bin
            if (binsData) {
                const merged = binsData.map(bin => {
                    // Find the most recent collection for this bin
                    const latest = collectionsData?.find(c => c.bin_id === bin.bin_id);
                    return {
                        ...bin,
                        current_fill: latest ? latest.fill_level_percent : 0
                    };
                });
                setBins(merged);
            }
        };
        fetchData();
    }, []);

    // Custom Icons
    const getIcon = (fill: number) => {
        let color = 'green';
        if (fill > 85) color = 'red';
        else if (fill > 50) color = 'gold'; // gold/yellow

        // Using GitHub hosted leaflet-color-markers for stability
        return new Icon({
            iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });
    };

    // Default center (Mumbai)
    const position: [number, number] = [19.0760, 72.8777];

    return (
        <div className="h-[400px] w-full rounded-xl overflow-hidden border z-0">
            <MapContainer center={position} zoom={11} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />
                {bins.map((bin) => (
                    (bin.latitude && bin.longitude) && (
                        <Marker
                            key={bin.bin_id}
                            position={[bin.latitude, bin.longitude]}
                            icon={getIcon(bin.current_fill || 0)}
                        >
                            <Popup>
                                <div className="font-bold">{bin.bin_id}</div>
                                <div className="text-sm">{bin.location_name}</div>
                                <div className="text-xs capitalize text-muted-foreground mb-1">{bin.zone_type}</div>
                                <div className={`text-sm font-semibold ${(bin.current_fill || 0) > 85 ? 'text-red-600' :
                                    (bin.current_fill || 0) > 50 ? 'text-amber-600' : 'text-green-600'
                                    }`}>
                                    Fill Level: {bin.current_fill || 0}%
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>
        </div>
    );
}
