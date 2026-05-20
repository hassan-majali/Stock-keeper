import { NavLink } from "react-router-dom";
import { LayoutDashboard, Star, BriefcaseBusiness, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/watchlist", icon: Star, label: "Watchlist" },
  { to: "/portfolio", icon: BriefcaseBusiness, label: "Portfolio" },
  { to: "/search", icon: Search, label: "Search" },
];

export function MobileNav() {
  return (
    <nav className="flex border-t border-border bg-card">
      {navItems.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            cn(
              "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors min-h-[56px]",
              isActive ? "text-primary" : "text-muted-foreground"
            )
          }
        >
          <Icon className="h-5 w-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
