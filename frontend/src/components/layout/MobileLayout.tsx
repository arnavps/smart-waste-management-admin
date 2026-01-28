import { Outlet } from "react-router-dom";
import { Truck } from "lucide-react";

export function MobileLayout() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-primary text-primary-foreground p-4 shadow-md sticky top-0 z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <img src="/logo.png" alt="VerdaFlow" className="h-8 w-auto" />
                    </div>
                    <div className="text-xs opacity-80">Crew App v1.0</div>
                </div>
            </header>
            <main className="flex-1 p-4 pb-20">
                <Outlet />
            </main>
        </div>
    );
}
