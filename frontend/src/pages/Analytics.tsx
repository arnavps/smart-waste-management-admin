import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, DollarSign, Package, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Analytics() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalWeight: 0,
        totalCollections: 0,
        avgEfficiency: 0
    });
    const [chartData, setChartData] = useState<any[]>([]);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const { data: collections } = await supabase
                .from('collections')
                .select('*')
                .order('collected_at', { ascending: true }); // collected_at

            if (collections && collections.length > 0) {
                // Mock weight calc: (fill_level_percent / 100) * 1100 Liters * 0.5 kg/L density
                // If collected_weight_kg exists, use it, else derive
                const withWeight = collections.map(c => ({
                    ...c,
                    weight: c.collected_weight_kg || (c.fill_level_percent / 100 * 1100 * 0.45)
                }));

                // 1. Calculate Grand Totals
                const totalWeight = withWeight.reduce((acc, curr) => acc + (curr.weight || 0), 0);

                // 2. Prepare Chart Data (Group by Date)
                const grouped = withWeight.reduce((acc: any, curr) => {
                    const date = new Date(curr.collected_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    if (!acc[date]) acc[date] = 0;
                    acc[date] += curr.weight;
                    return acc;
                }, {});

                const formattedChartData = Object.keys(grouped).map(date => ({
                    name: date,
                    weight: Math.round(grouped[date])
                }));

                setStats({
                    totalWeight,
                    totalCollections: collections.length,
                    avgEfficiency: 85 // Mocked for now -> requires route logic
                });
                setChartData(formattedChartData);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
    const PIE_DATA = [
        { name: 'Organic', value: 400 },
        { name: 'Recyclable', value: 300 },
        { name: 'Hazardous', value: 100 },
        { name: 'General', value: 200 },
    ];

    if (loading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Efficiency</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+ {stats.avgEfficiency}%</div>
                        <p className="text-xs text-muted-foreground">Average fill level at collection</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ops Cost Savings</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹ {Math.round(stats.totalWeight * 2.5).toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Est. value recovered</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Waste Collected</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{Math.round(stats.totalWeight / 1000)} Tons</div>
                        <p className="text-xs text-muted-foreground">Total volume processed</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Collections</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalCollections}</div>
                        <p className="text-xs text-muted-foreground">Trips completed</p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="waste-type">Waste Type Analysis</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Collection Volume Trends</CardTitle>
                            <CardDescription>Daily waste collection over time.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[400px] w-full min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                        <XAxis dataKey="name" className="text-xs" />
                                        <YAxis className="text-xs" />
                                        <Tooltip contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }} />
                                        <Area type="monotone" dataKey="weight" stroke="#10b981" fillOpacity={1} fill="url(#colorWeight)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="waste-type">
                    <Card>
                        <CardHeader>
                            <CardTitle>Waste Composition Analysis</CardTitle>
                            <CardDescription>Breakdown by biological, recyclable, and hazardous.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[400px] w-full min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={PIE_DATA}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={150}
                                            fill="#8884d8"
                                            dataKey="value"
                                            label={({ name, percent }: { name: string; percent?: number }) => `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                        >
                                            {PIE_DATA.map((_entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
