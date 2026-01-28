import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, TrendingUp, MapPin } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Crews() {
    const [crews, setCrews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCrews();
    }, []);

    const fetchCrews = async () => {
        try {
            const { data, error } = await supabase
                .from('crews')
                .select('*')
                .order('name');

            if (error) throw error;

            // Mock scores/ranks for now as crew_performance might be empty
            const formatted = (data || []).map((c, i) => ({
                ...c,
                id: c.crew_id,
                rank: i + 1,
                score: 1200 - (i * 100), // mock descending score
                streak: Math.floor(Math.random() * 20),
                location: 'Mumbai' // default
            }));

            setCrews(formatted);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading crews...</div>;

    if (crews.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold tracking-tight">Crew Management</h1>
                </div>
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg bg-muted/10 text-center">
                    <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Active Crews</h3>
                    <p className="text-muted-foreground max-w-sm">
                        Your fleet is empty. Load demo data to populate your team.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Crew Management</h1>
                    <p className="text-muted-foreground">Monitor performance and active locations.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {crews.map((crew) => (
                    <Card key={crew.id}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Rank #{crew.rank}</CardTitle>
                            {crew.rank === 1 && <Trophy className="h-4 w-4 text-yellow-500" />}
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${crew.name}`} />
                                    <AvatarFallback>{crew.name.substring(0, 2)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-lg font-bold">{crew.name}</p>
                                    <p className="text-xs text-muted-foreground capitalize">{crew.status}</p>
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Star className="h-3 w-3 text-amber-500" />
                                    <span className="font-semibold text-foreground">{crew.score}</span> pts
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <TrendingUp className="h-3 w-3 text-green-500" />
                                    <span className="font-semibold text-foreground">{crew.streak}</span> day streak
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {crew.location}
                                </div>
                                <Badge variant={crew.status === 'active' ? 'default' : 'secondary'} className="capitalize">{crew.status}</Badge>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Performance Trends</CardTitle>
                    <CardDescription>Weekly efficiency ratings per crew</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={crews} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-muted" />
                                <XAxis type="number" className="text-xs" hide />
                                <YAxis dataKey="name" type="category" width={100} className="text-xs font-medium" />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
                                />
                                <Bar dataKey="score" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} name="Efficiency Score" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
