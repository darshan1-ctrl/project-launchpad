import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut } from "lucide-react";

const Index = () => {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg">StudyBuddy</h1>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>

        <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center space-y-3">
          <h2 className="text-xl font-bold">Welcome! 🎉</h2>
          <p className="text-sm text-muted-foreground">
            Your study dashboard is coming soon. Phase 1 authentication is complete.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
