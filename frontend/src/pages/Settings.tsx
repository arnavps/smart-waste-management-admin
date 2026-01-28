import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function Settings() {
    const [loading, setLoading] = useState(false);

    return (
        <div className="space-y-6 max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Operational Parameters</CardTitle>
                    <CardDescription>Configure global system thresholds.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Overflow Threshold (%)</Label>
                            <Input defaultValue="85" />
                        </div>
                        <div className="space-y-2">
                            <Label>Prediction Window (Days)</Label>
                            <Input defaultValue="7" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Organization Details</CardTitle>
                    <CardDescription>Manage municipal profile.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Organization Name</Label>
                        <Input defaultValue="Mumbai Municipal Corporation" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Timezone</Label>
                            <Input defaultValue="Asia/Kolkata" disabled />
                        </div>
                        <div className="space-y-2">
                            <Label>Currency</Label>
                            <Input defaultValue="INR" disabled />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </div>
        </div>
    );
}
