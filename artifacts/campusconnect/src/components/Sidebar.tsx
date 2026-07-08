import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  BellRing, 
  MessageSquare, 
  BookOpen, 
  Users,
  Compass
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/notices", label: "Notice Board", icon: BellRing },
  { href: "/forum", label: "Doubt Forum", icon: MessageSquare },
  { href: "/resources", label: "Resources", icon: BookOpen },
  { href: "/portfolio", label: "Student Portfolios", icon: Users },
];

export function Sidebar() {
  const [location] = useLocation();
  const { userProfile } = useAuth();

  return (
    <div className="flex flex-col h-full py-6">
      <div className="px-6 mb-8 flex items-center gap-2">
        <Compass className="h-6 w-6 text-primary" />
        <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
          Connect
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href || location.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent/5 hover:text-foreground"
                )}
                data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
              >
                <item.icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      {userProfile?.role === "admin" && (
        <div className="px-6 mt-auto">
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-semibold text-primary">Admin Access</span>
          </div>
        </div>
      )}
    </div>
  );
}
