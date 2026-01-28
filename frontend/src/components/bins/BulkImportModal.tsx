import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { Loader2, Upload, FileText, AlertCircle, CheckCircle } from "lucide-react";
import Papa from "papaparse";

export function BulkImportModal({ onImportComplete, isOpen, onClose }: { onImportComplete: () => void, isOpen: boolean, onClose: () => void }) {
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState<{ total: number, success: number, fail: number } | null>(null);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
            setStats(null);
        }
    };

    const handleImport = async () => {
        if (!file) return;
        setLoading(true);
        setError(null);
        setStats(null);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const rows = results.data as any[];
                let successCount = 0;
                let failCount = 0;

                for (const row of rows) {
                    try {
                        // Basic validation
                        if (!row.bin_id || !row.location_name || !row.latitude || !row.longitude) {
                            throw new Error("Missing required fields");
                        }

                        const { error: insertError } = await supabase.from('bins').insert([
                            {
                                bin_id: row.bin_id,
                                location_name: row.location_name,
                                latitude: parseFloat(row.latitude),
                                longitude: parseFloat(row.longitude),
                                zone_type: row.zone_type?.toLowerCase() || 'residential',
                                zone_id: 'ZONE_001', // Default
                                capacity_liters: parseInt(row.capacity_liters || '240'),
                                status: 'active'
                            }
                        ]);

                        if (insertError) throw insertError;
                        successCount++;
                    } catch (err) {
                        console.error(`Failed to import bin ${row.bin_id}:`, err);
                        failCount++;
                    }
                }

                setStats({ total: rows.length, success: successCount, fail: failCount });
                setLoading(false);
                if (successCount > 0) {
                    onImportComplete();
                }
            },
            error: (err) => {
                setError("Failed to parse CSV file: " + err.message);
                setLoading(false);
            }
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg p-6 w-full max-w-md shadow-lg">
                <h2 className="text-xl font-bold mb-4">Bulk Import Bins</h2>

                {!stats ? (
                    <div className="space-y-4">
                        <div className="border-2 border-dashed rounded-lg p-8 text-center space-y-2 hover:bg-muted/50 transition-colors">
                            <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                            <Label htmlFor="csv_file" className="cursor-pointer block">
                                <span className="text-sm font-medium text-primary hover:underline">Click to upload CSV</span>
                                <p className="text-xs text-muted-foreground mt-1">bin_id, location_name, latitude, longitude, zone_type, capacity_liters</p>
                            </Label>
                            <Input id="csv_file" type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
                        </div>

                        {file && (
                            <div className="flex items-center gap-2 text-sm bg-muted p-2 rounded">
                                <FileText className="h-4 w-4" />
                                <span className="truncate flex-1">{file.name}</span>
                                <Button variant="ghost" size="sm" onClick={() => setFile(null)}>Remove</Button>
                            </div>
                        )}

                        {error && (
                            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-4">
                            <Button variant="outline" onClick={onClose}>Cancel</Button>
                            <Button onClick={handleImport} disabled={!file || loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Import Bins
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4 text-center">
                        <div className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center ${stats.fail === 0 ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                            <CheckCircle className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">Import Completed</h3>
                            <p className="text-sm text-muted-foreground">Processed {stats.total} rows</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="p-2 bg-green-50 text-green-700 rounded border border-green-100">
                                <span className="font-bold block text-lg">{stats.success}</span>
                                Success
                            </div>
                            <div className="p-2 bg-red-50 text-red-700 rounded border border-red-100">
                                <span className="font-bold block text-lg">{stats.fail}</span>
                                Failed
                            </div>
                        </div>
                        <Button className="w-full" onClick={onClose}>Close</Button>
                    </div>
                )}
            </div>
        </div>
    );
}
