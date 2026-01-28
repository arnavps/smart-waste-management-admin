import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { Loader2, Plus } from "lucide-react";

export function AddBinModal({ onBinAdded, isOpen, onClose }: { onBinAdded: () => void, isOpen: boolean, onClose: () => void }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        bin_id: '',
        location_name: '',
        latitude: '',
        longitude: '',
        zone_type: 'residential',
        capacity_liters: '240',
    });

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { error } = await supabase.from('bins').insert([
                {
                    bin_id: formData.bin_id,
                    location_name: formData.location_name,
                    latitude: parseFloat(formData.latitude),
                    longitude: parseFloat(formData.longitude),
                    zone_type: formData.zone_type,
                    zone_id: 'ZONE_001', // Default for now
                    capacity_liters: parseInt(formData.capacity_liters),
                    status: 'active'
                }
            ]);

            if (error) throw error;
            onBinAdded();
            onClose();
            setFormData({
                bin_id: '',
                location_name: '',
                latitude: '',
                longitude: '',
                zone_type: 'residential',
                capacity_liters: '240',
            });
        } catch (error) {
            console.error('Error adding bin:', error);
            alert('Failed to add bin');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg p-6 w-full max-w-md shadow-lg">
                <h2 className="text-xl font-bold mb-4">Add New Bin</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="bin_id">Bin ID</Label>
                        <Input id="bin_id" value={formData.bin_id} onChange={e => setFormData({ ...formData, bin_id: e.target.value })} required placeholder="BIN-001" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location_name">Location Name</Label>
                        <Input id="location_name" value={formData.location_name} onChange={e => setFormData({ ...formData, location_name: e.target.value })} required placeholder="Main Street, Corner" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="latitude">Latitude</Label>
                            <Input id="latitude" type="number" step="any" value={formData.latitude} onChange={e => setFormData({ ...formData, latitude: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="longitude">Longitude</Label>
                            <Input id="longitude" type="number" step="any" value={formData.longitude} onChange={e => setFormData({ ...formData, longitude: e.target.value })} required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="zone_type">Zone Type</Label>
                            <select
                                id="zone_type"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                value={formData.zone_type}
                                onChange={e => setFormData({ ...formData, zone_type: e.target.value })}
                            >
                                <option value="residential">Residential</option>
                                <option value="commercial">Commercial</option>
                                <option value="park">Park</option>
                                <option value="transit">Transit</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="capacity">Capacity (L)</Label>
                            <Input id="capacity" type="number" value={formData.capacity_liters} onChange={e => setFormData({ ...formData, capacity_liters: e.target.value })} required />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Add Bin
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
