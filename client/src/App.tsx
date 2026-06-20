import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { GuestRoute } from "@/components/layout/GuestRoute";
import { Login } from "@/pages/Login";
import { SignUp } from "@/pages/SignUp";
import { VerifyEmail } from "@/pages/VerifyEmail";
import { Dashboard } from "@/pages/Dashboard";
import { Trading } from "@/pages/Trading";
import { TradeHistory } from "@/pages/TradeHistory";
import { Portfolio } from "@/pages/Portfolio";
import { StockDetail } from "@/pages/StockDetail";
import { config } from "./config";
import {Chart} from "@pages/Chart";
export default function App() {

  return (
    <BrowserRouter>
      <Routes>
        {/* Guest-only: redirect to dashboard if already logged in */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          {config.nodeEnv !== "production" && (
            <>
              <Route path="/signup" element={<SignUp />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
            </>
          )}
        </Route>

        {/* Protected: redirect to login if not authenticated */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="trade" element={<Trading />} />
            <Route path="stock/:symbol" element={<StockDetail />} />
            <Route path="history" element={<TradeHistory />} />
            <Route path="portfolio" element={<Portfolio />} />
            <Route path="chart" element={<Chart />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
