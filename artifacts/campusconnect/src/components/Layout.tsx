import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { Button } from "./ui/button";
import { LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Avatar, AvatarFallback } from "./ui/avatar";

export function Layout({ children }: { children: ReactNode }) {
  const { userProfile } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-4 sticky top-0 z-10">
          <div className="flex items-center gap-3 md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" data-testid="mobile-menu-btn">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 border-r border-border bg-card">
                <Sidebar />
              </SheetContent>
            </Sheet>
            <div className="font-bold text-lg tracking-tight text-primary">CampusConnect</div>
          </div>
          
          <div className="hidden md:block font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
            CampusConnect Hub
          </div>

          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-medium" data-testid="text-username">{userProfile.displayName}</span>
                  <span className="text-xs text-muted-foreground capitalize">{userProfile.role}</span>
                </div>
                <Avatar style={{ backgroundColor: userProfile.avatarColor }} className="h-9 w-9 text-white font-semibold">
                  <AvatarFallback className="bg-transparent">{userProfile.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout" data-testid="btn-logout" className="hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/50">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
