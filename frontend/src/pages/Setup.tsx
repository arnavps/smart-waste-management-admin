import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function Setup() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        city_name: '',
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        truck_capacity_liters: '5000',
        max_working_hours: '8',
        fuel_cost_per_km: '12',
        labor_cost_per_hour: '400',
        overflow_threshold: '85',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const saveSettings = async () => {
        setLoading(true);
        try {
            const settingsUpdates = Object.entries(formData).map(([key, value]) => ({
                setting_key: key,
                setting_value: value,
                updated_at: new Date().toISOString(),
            }));

            const { error } = await supabase
                .from('system_settings')
                .upsert(settingsUpdates);

            if (error) throw error;
            setStep(step + 1);
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Failed to save settings. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Welcome to VerdaFlow</CardTitle>
                    <CardDescription>Let's set up your cloud-first waste management system.</CardDescription>
                </CardHeader>
                <CardContent>
                    {step === 1 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Organization Details</h3>
                            <div className="space-y-2">
                                <Label htmlFor="city_name">City / Municipality Name</Label>
                                <Input id="city_name" name="city_name" value={formData.city_name} onChange={handleChange} placeholder="e.g. Mumbai Municipal Corp" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="timezone">Timezone</Label>
                                    <select
                                        id="timezone"
                                        name="timezone"
                                        value={formData.timezone}
                                        onChange={handleChange}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        <option value="Asia/Kolkata">Asia/Kolkata</option>
                                        <option value="UTC">UTC</option>
                                        <option value="America/New_York">America/New_York</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="currency">Currency</Label>
                                    <Input id="currency" name="currency" value={formData.currency} onChange={handleChange} placeholder="INR" />
                                </div>
                            </div>
                            <Button className="w-full" onClick={() => setStep(2)} disabled={!formData.city_name}>Next</Button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Operational Parameters</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="truck_capacity_liters">Truck Capacity (L)</Label>
                                    <Input type="number" id="truck_capacity_liters" name="truck_capacity_liters" value={formData.truck_capacity_liters} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="max_working_hours">Shift Hours</Label>
                                    <Input type="number" id="max_working_hours" name="max_working_hours" value={formData.max_working_hours} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="fuel_cost_per_km">Fuel Cost / KM</Label>
                                    <Input type="number" id="fuel_cost_per_km" name="fuel_cost_per_km" value={formData.fuel_cost_per_km} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="labor_cost_per_hour">Labor Cost / Hr</Label>
                                    <Input type="number" id="labor_cost_per_hour" name="labor_cost_per_hour" value={formData.labor_cost_per_hour} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" className="w-full" onClick={() => setStep(1)}>Back</Button>
                                <Button className="w-full" onClick={saveSettings} disabled={loading}>
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save & Continue
                                </Button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="text-center space-y-6 py-4">
                            <div className="mx-auto h-12 w-12 text-green-500 bg-green-100 rounded-full flex items-center justify-center">
                                <CheckCircle2 className="h-6 w-6" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold">System Configured!</h3>
                                <p className="text-muted-foreground">Your operational parameters have been saved.</p>
                            </div>
                            <Button className="w-full" onClick={() => navigate('/dashboard')}>
                                Go to Dashboard
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
