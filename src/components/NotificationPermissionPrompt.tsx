import { useState, useEffect } from "react";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePushNotifications } from "@/hooks/usePushNotifications";

const DISMISS_KEY = "notif-prompt-dismissed";

const NotificationPermissionPrompt = () => {
  const { permission, supported, requestPermission } = usePushNotifications();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (!supported || permission !== "default" || dismissed) return null;

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="p-4 flex items-start gap-3">
        <div className="h-9 w-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
          <Bell className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Stay on track</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Allow notifications to get study reminders, deadline alerts, and habit nudges.
          </p>
          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              onClick={async () => {
                await requestPermission();
                handleDismiss();
              }}
            >
              Enable
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDismiss}>
              Not now
            </Button>
          </div>
        </div>
        <button onClick={handleDismiss} className="text-muted-foreground hover:text-foreground" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      </CardContent>
    </Card>
  );
};

export default NotificationPermissionPrompt;
