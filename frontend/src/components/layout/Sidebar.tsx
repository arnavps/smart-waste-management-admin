import { LayoutDashboard, Trash2, Map, Bell, BarChart3, Users, Settings, Database } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import axios from "axios";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Bins", href: "/bins", icon: Trash2 },
    { name: "Routes", href: "/routes", icon: Map },
    { name: "Alerts", href: "/alerts", icon: Bell },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Crews", href: "/crews", icon: Users },
    { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
    const location = useLocation();
    const [loading, setLoading] = useState(false);

    const handleDemoAction = async (action: 'seed' | 'reset') => {
        if (!confirm(`Are you sure you want to ${action} demo data?`)) return;
        setLoading(true);
        try {
            await axios.post(`http://localhost:3000/api/demo/${action}`);
            await axios.post(`http://localhost:3000/api/demo/${action}`);
            // Force a hard reload to ensure all cached data is cleared/refetched
            window.location.href = window.location.href;
            window.location.reload();
        } catch (error) {
            console.error(error);
            alert("Failed to update demo data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-full w-64 flex-col bg-card border-r">
            <div className="p-6">
                <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="VerdaFlow" className="h-8 w-auto" />
                    <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        VerdaFlow
                    </h1>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Cloud Waste Management</p>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-2">
                {navigation.map((item) => {
                    const isActive = location.pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={cn(
                                "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                        >
                            <item.icon
                                className={cn(
                                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                )}
                                aria-hidden="true"
                            />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
            <div className="p-4 border-t space-y-4">
                <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Demo Controls</p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => handleDemoAction('seed')}
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Database className="h-3 w-3 mr-2" />}
                        Load Demo Data
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => handleDemoAction('reset')}
                        disabled={loading}
                    >
                        Clear Data
                    </Button>
                </div>

                <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-semibold text-primary">AD</span>
                    </div>
                    <div className="ml-3">
                        <p className="text-sm font-medium">Admin User</p>
                        <p className="text-xs text-muted-foreground">Mumbai Corporation</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
