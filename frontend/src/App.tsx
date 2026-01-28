import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import Bins from "@/pages/Bins";
import Setup from "@/pages/Setup";
import RoutesPage from "@/pages/Routes";
import Alerts from "@/pages/Alerts";
import Analytics from "@/pages/Analytics";
import Crews from "@/pages/Crews";
import Settings from "@/pages/Settings";
import { MobileLayout } from "@/components/layout/MobileLayout";
import CrewLogin from "@/pages/mobile/CrewLogin";
import RouteView from "@/pages/mobile/RouteView";
import BinReport from "@/pages/mobile/BinReport";
import "leaflet/dist/leaflet.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/setup" element={<Setup />} />
        <Route path="/mobile" element={<MobileLayout />}>
          <Route index element={<Navigate to="/mobile/login" replace />} />
          <Route path="login" element={<CrewLogin />} />
          <Route path="routes" element={<RouteView />} />
          <Route path="report/:binId" element={<BinReport />} />
        </Route>

        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="bins" element={<Bins />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="crews" element={<Crews />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<div>Page Not Found</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
