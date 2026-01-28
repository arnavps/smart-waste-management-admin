import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { Plus, Search, Filter, Upload } from "lucide-react";
import { AddBinModal } from "@/components/bins/AddBinModal";
import { BulkImportModal } from "@/components/bins/BulkImportModal";

export default function Bins() {
    const [bins, setBins] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

    const fetchBins = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('bins')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching bins:', error);
        } else {
            setBins(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchBins();
    }, []);

    const filteredBins = bins.filter(bin =>
        bin.bin_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bin.location_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Bin Management</h1>
                    <p className="text-muted-foreground">Monitor and manage waste containers across the city.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsBulkModalOpen(true)}>
                        <Upload className="mr-2 h-4 w-4" /> Import CSV
                    </Button>
                    <Button onClick={() => setIsAddModalOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Add Bin
                    </Button>
                </div>
            </div>

            <div className="flex gap-4 items-center">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by ID or Location..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Bins ({filteredBins.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm text-left">
                                <thead className="[&_tr]:border-b">
                                    <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Bin ID</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Location</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Zone</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Capacity</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="p-4 text-center">Loading bins...</td>
                                        </tr>
                                    ) : filteredBins.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="p-4 text-center text-muted-foreground">No bins found. Add one to get started.</td>
                                        </tr>
                                    ) : (
                                        filteredBins.map((bin) => (
                                            <tr key={bin.bin_id} className="border-b transition-colors hover:bg-muted/50">
                                                <td className="p-4 font-medium">{bin.bin_id}</td>
                                                <td className="p-4">{bin.location_name}</td>
                                                <td className="p-4 capitalize">{bin.zone_type}</td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${bin.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {bin.status}
                                                    </span>
                                                </td>
                                                <td className="p-4">{bin.capacity_liters}L</td>
                                                <td className="p-4 text-right">
                                                    <Button variant="ghost" size="sm">Edit</Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <AddBinModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onBinAdded={fetchBins}
            />
            <BulkImportModal
                isOpen={isBulkModalOpen}
                onClose={() => setIsBulkModalOpen(false)}
                onImportComplete={fetchBins}
            />
        </div>
    );
}
