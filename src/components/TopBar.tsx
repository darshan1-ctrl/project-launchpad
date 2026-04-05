import NotificationCenter from "@/components/NotificationCenter";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/contexts/AuthContext";
import { NavLink } from "react-router-dom";
import {
  Settings, HelpCircle, LogOut, BookOpen, Moon, Sun,
  FileText, Award, Users, Youtube
} from "lucide-react";
import { useState } from "react";

const drawerLinks = [
  { path: "/profile", label: "My Profile", icon: Settings },
  { path: "/stats", label: "Statistics", icon: FileText },
  { path: "/videos", label: "Videos", icon: Youtube },
  { path: "/achievements", label: "Achievements", icon: Award },
  { path: "/study-groups", label: "Study Groups", icon: Users },
  { path: "/help", label: "Help & Support", icon: HelpCircle },
];

interface TopBarProps {
  title?: string;
  showBack?: boolean;
}

const TopBar = ({ title = "StudyBuddy" }: TopBarProps) => {
  const { user, signOut } = useAuth();
  const [isDark, setIsDark] = useState(
    document.documentElement.classList.contains("dark")
  );

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark");
    setIsDark(!isDark);
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="max-w-lg mx-auto flex items-center justify-between h-14 px-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <div className="p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {user?.user_metadata?.full_name || "Student"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            <nav className="p-3 space-y-1" aria-label="Side navigation">
              {drawerLinks.map(({ path, label, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {label}
                </NavLink>
              ))}

              <button
                onClick={toggleTheme}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors w-full"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Moon className="h-4 w-4 text-muted-foreground" />
                )}
                {isDark ? "Light Mode" : "Dark Mode"}
              </button>

              <div className="border-t border-border my-2" />

              <button
                onClick={signOut}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-destructive/10 text-destructive transition-colors w-full"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </nav>
          </SheetContent>
        </Sheet>

        <h1 className="font-bold text-base">{title}</h1>

        <NotificationCenter />
      </div>
    </header>
  );
};

export default TopBar;
