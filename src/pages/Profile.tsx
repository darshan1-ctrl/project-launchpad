import { useState, useEffect, useRef } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  User, Bell, Moon, Sun,
  Download, Trash2, HelpCircle, ChevronRight, Camera, LogOut, Target
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePreferences, useUpsertPreferences } from "@/hooks/usePreferences";
import { useProfile, useUpdateProfile, useUploadAvatar } from "@/hooks/useProfile";

const Profile = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const { data: prefs } = usePreferences();
  const upsertPrefs = useUpsertPreferences();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains("dark"));

  useEffect(() => {
    if (profile) {
      setFullName(profile.display_name || "");
      setBio(profile.bio || "");
    }
  }, [profile]);

  const handleAvatarClick = () => fileInputRef.current?.click();
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Image too large", description: "Max 5MB", variant: "destructive" });
      return;
    }
    uploadAvatar.mutate(file, {
      onSuccess: () => toast({ title: "Avatar updated ✓" }),
      onError: () => toast({ title: "Upload failed", variant: "destructive" }),
    });
  };

  const saveProfile = () => {
    updateProfile.mutate(
      { display_name: fullName.trim() || null, bio: bio.trim() || null },
      {
        onSuccess: () => toast({ title: "Profile updated ✓" }),
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      }
    );
  };

  // Sync local state from DB prefs
  const [dailyGoal, setDailyGoal] = useState(60);
  const [studyMethod, setStudyMethod] = useState("pomodoro");
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [breakReminder, setBreakReminder] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);

  useEffect(() => {
    if (prefs) {
      setDailyGoal(prefs.daily_study_goal_minutes ?? 60);
      setStudyMethod(prefs.preferred_study_method ?? "pomodoro");
      setNotifEnabled(prefs.notification_enabled ?? true);
      setSoundEnabled(prefs.sound_enabled ?? true);
      setBreakReminder(prefs.break_reminder_enabled ?? true);
      setWeeklyReport(prefs.weekly_report_enabled ?? true);
    }
  }, [prefs]);

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark");
    setIsDark(next);
    upsertPrefs.mutate({ theme: next ? "dark" : "light" });
  };

  const savePreferences = () => {
    upsertPrefs.mutate({
      daily_study_goal_minutes: dailyGoal,
      preferred_study_method: studyMethod,
      notification_enabled: notifEnabled,
      sound_enabled: soundEnabled,
      break_reminder_enabled: breakReminder,
      weekly_report_enabled: weeklyReport,
      theme: isDark ? "dark" : "light",
    }, {
      onSuccess: () => toast({ title: "Preferences saved ✓" }),
      onError: () => toast({ title: "Failed to save", variant: "destructive" }),
    });
  };

  return (
    <AppLayout title="Profile">
      <div className="px-4 py-5 space-y-5">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-primary" />
              )}
            </div>
            <button
              onClick={handleAvatarClick}
              disabled={uploadAvatar.isPending}
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg disabled:opacity-50"
              aria-label="Upload avatar"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div className="text-center">
            <p className="font-bold">{fullName || profile?.display_name || "Student"}</p>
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
                <Label className="text-xs">Display Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" maxLength={100} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Email</Label>
                <Input value={user?.email || ""} disabled className="opacity-60" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Bio</Label>
                <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about yourself" rows={3} maxLength={500} />
              </div>
            </div>
            <Button size="sm" className="w-full" onClick={saveProfile} disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        {/* Study Preferences */}
        <Card className="border shadow-sm">
          <CardContent className="p-4 space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" /> Study Preferences
            </h3>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Daily Study Goal (minutes)</Label>
                <div className="flex gap-2">
                  {[30, 60, 90, 120].map((m) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={dailyGoal === m ? "default" : "outline"}
                      className="rounded-full flex-1"
                      onClick={() => setDailyGoal(m)}
                    >
                      {m}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Preferred Study Method</Label>
                <Select value={studyMethod} onValueChange={setStudyMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pomodoro">Pomodoro</SelectItem>
                    <SelectItem value="time-blocking">Time Blocking</SelectItem>
                    <SelectItem value="free-flow">Free Flow</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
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
                { label: "Notifications", checked: notifEnabled, onChange: setNotifEnabled },
                { label: "Sounds", checked: soundEnabled, onChange: setSoundEnabled },
                { label: "Break Reminders", checked: breakReminder, onChange: setBreakReminder },
                { label: "Weekly Report", checked: weeklyReport, onChange: setWeeklyReport },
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

        {/* Save All Preferences */}
        <Button className="w-full" onClick={savePreferences} disabled={upsertPrefs.isPending}>
          {upsertPrefs.isPending ? "Saving..." : "Save All Preferences"}
        </Button>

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
