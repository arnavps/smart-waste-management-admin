import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { Loader2, Camera, CheckCircle2, AlertTriangle } from "lucide-react";
import { Label } from "@/components/ui/label";

export default function BinReport() {
    const { binId } = useParams();
    const navigate = useNavigate();
    const [bin, setBin] = useState<any>(null);
    const [fillLevel, setFillLevel] = useState(50);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchBin = async () => {
            setLoading(true);
            const { data } = await supabase.from('bins').select('*').eq('bin_id', binId).single();
            if (data) setBin(data);
            setLoading(false);
        };
        if (binId) fetchBin();
    }, [binId]);

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const { error } = await supabase.from('collections').insert([
                {
                    bin_id: binId,
                    fill_level_percent: fillLevel,
                    crew_id: localStorage.getItem('crew_id') || 'DEMO_CREW',
                    collected_at: new Date().toISOString(),
                    // route_id: 'ROUTE_DEMO' // Optional
                }
            ]);

            if (error) throw error;
            setSuccess(true);

            // Auto redirect after 2 sec
            setTimeout(() => {
                navigate('/mobile/routes');
            }, 2000);

        } catch (err) {
            console.error('Failed to submit report:', err);
            alert('Failed to submit report');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto" /></div>;
    if (!bin) return <div className="p-8 text-center">Bin not found</div>;

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 p-6">
                <div className="h-20 w-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="h-10 w-10" />
                </div>
                <h2 className="text-2xl font-bold">Report Submitted!</h2>
                <p className="text-muted-foreground">+5 Points Earned ⭐</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="p-6">
                    <h2 className="text-xl font-bold">{bin.location_name}</h2>
                    <p className="text-sm text-muted-foreground">ID: {bin.bin_id}</p>
                    <div className="mt-2 inline-flex items-center px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs font-medium capitalize">
                        {bin.zone_type} Zone
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <Label className="text-lg">Fill Level: {fillLevel}%</Label>
                <input
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={fillLevel}
                    onChange={(e) => setFillLevel(parseInt(e.target.value))}
                    className="w-full h-4 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Empty</span>
                    <span>Half</span>
                    <span>Full</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-2">
                    <Button variant="outline" size="sm" onClick={() => setFillLevel(0)}>Empty (0%)</Button>
                    <Button variant="outline" size="sm" onClick={() => setFillLevel(50)}>Half (50%)</Button>
                    <Button variant="outline" size="sm" onClick={() => setFillLevel(100)}>Full (100%)</Button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-32 flex flex-col gap-2">
                    <Camera className="h-8 w-8 text-muted-foreground" />
                    <span>Add Photo</span>
                </Button>
                <Button variant="outline" className="h-32 flex flex-col gap-2 bg-amber-50 border-amber-200 hover:bg-amber-100 hover:text-amber-900 border-dashed">
                    <AlertTriangle className="h-8 w-8 text-amber-500" />
                    <span>Report Issue</span>
                </Button>
            </div>

            <Button className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700" onClick={handleSubmit} disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin mr-2" /> : "SUBMIT REPORT"}
            </Button>
        </div>
    );
}
