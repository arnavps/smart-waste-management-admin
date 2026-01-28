import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

export default function CrewLogin() {
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // For MVP, we'll just check if the crew exists by phone or just allow demo login
        // In production, this would use OTP
        try {
            const { data, error } = await supabase
                .from('crews')
                .select('*')
                .eq('phone', phone)
                .single();

            // Demo fallback if no crew found or table empty
            if (error || !data) {
                console.log("Crew not found, proceeding as demo user");
                localStorage.setItem('crew_id', 'DEMO_CREW');
                localStorage.setItem('crew_name', 'Demo Crew');
            } else {
                localStorage.setItem('crew_id', data.crew_id);
                localStorage.setItem('crew_name', data.name);
            }

            navigate('/mobile/routes');
        } catch (err) {
            console.error(err);
            navigate('/mobile/routes'); // Fallback for demo
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Crew Login</CardTitle>
                    <CardDescription>Enter your registered phone number</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="+91 99999 99999"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Verifying..." : "Send OTP"}
                        </Button>
                        <div className="text-center text-xs text-muted-foreground mt-4">
                            <p>Demo Mode: Enter any number to login</p>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
