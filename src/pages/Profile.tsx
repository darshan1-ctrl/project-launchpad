import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  User, Mail, GraduationCap, Bell, Moon, Sun,
  Download, Trash2, HelpCircle, ChevronRight, Camera, LogOut
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || "");
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains("dark"));
  const [notifStudy, setNotifStudy] = useState(true);
  const [notifGoals, setNotifGoals] = useState(true);
  const [notifTips, setNotifTips] = useState(false);

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark");
    setIsDark(!isDark);
  };

  return (
    <AppLayout title="Profile">
      <div className="px-4 py-5 space-y-5">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-10 h-10 text-primary" />
            </div>
            <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="text-center">
            <p className="font-bold">{fullName || "Student"}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        {/* Personal Info */}
        <Card className="border shadow-sm">
          <CardContent className="p-4 space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" /> Personal Info
            </h3>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Email</Label>
                <Input value={user?.email || ""} disabled className="opacity-60" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Education Level</Label>
                <Input value={user?.user_metadata?.education_level || ""} placeholder="e.g. Undergraduate" />
              </div>
            </div>
            <Button
              size="sm"
              className="w-full"
              onClick={() => toast({ title: "Profile updated" })}
            >
              Save Changes
            </Button>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border shadow-sm">
          <CardContent className="p-4 space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Bell className="h-4 w-4 text-muted-foreground" /> Notifications
            </h3>
            <div className="space-y-3">
              {[
                { label: "Study Reminders", checked: notifStudy, onChange: setNotifStudy },
                { label: "Goal Achievements", checked: notifGoals, onChange: setNotifGoals },
                { label: "AI Study Tips", checked: notifTips, onChange: setNotifTips },
              ].map(({ label, checked, onChange }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm">{label}</span>
                  <Switch checked={checked} onCheckedChange={onChange} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isDark ? <Moon className="h-4 w-4 text-muted-foreground" /> : <Sun className="h-4 w-4 text-muted-foreground" />}
                <span className="text-sm font-semibold">Dark Mode</span>
              </div>
              <Switch checked={isDark} onCheckedChange={toggleTheme} />
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card className="border shadow-sm">
          <CardContent className="p-4 space-y-1">
            {[
              { icon: Download, label: "Export Data", color: "" },
              { icon: HelpCircle, label: "Help & Support", color: "" },
              { icon: Trash2, label: "Delete Account", color: "text-destructive" },
            ].map(({ icon: Icon, label, color }) => (
              <button
                key={label}
                className={`flex items-center justify-between w-full py-2.5 text-sm ${color || "text-foreground"} hover:bg-muted/50 rounded-lg px-2 transition-colors`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full text-destructive border-destructive/30" onClick={signOut}>
          <LogOut className="h-4 w-4 mr-2" /> Sign Out
        </Button>
      </div>
    </AppLayout>
  );
};

export default Profile;
