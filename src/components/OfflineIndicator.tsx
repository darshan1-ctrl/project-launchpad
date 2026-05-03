import { useState, useEffect } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { subscribeQueue } from "@/lib/offlineQueue";

const OfflineIndicator = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    const unsub = subscribeQueue(setPending);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      unsub();
    };
  }, []);

  if (!isOffline && pending === 0) return null;

  return (
    <div className="fixed top-14 left-0 right-0 z-50 bg-warning text-warning-foreground text-center py-1.5 text-xs font-medium flex items-center justify-center gap-1.5">
      {isOffline ? (
        <>
          <WifiOff className="h-3 w-3" />
          You're offline — {pending > 0 ? `${pending} change${pending > 1 ? "s" : ""} queued` : "changes will sync when reconnected"}
        </>
      ) : (
        <>
          <RefreshCw className="h-3 w-3 animate-spin" />
          Syncing {pending} pending change{pending > 1 ? "s" : ""}…
        </>
      )}
    </div>
  );
};

export default OfflineIndicator;
