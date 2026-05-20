import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AppShell } from "./components/layout/AppShell";
import { LoginPage } from "./pages/auth/LoginPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { WatchlistPage } from "./pages/watchlist/WatchlistPage";
import { TickerDetailPage } from "./pages/watchlist/ticker-detail/TickerDetailPage";
import { PortfolioPage } from "./pages/portfolio/PortfolioPage";
import { SearchPage } from "./pages/search/SearchPage";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="/watchlist/:ticker" element={<TickerDetailPage />} />
                <Route path="/portfolio" element={<PortfolioPage />} />
                <Route path="/search" element={<SearchPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
