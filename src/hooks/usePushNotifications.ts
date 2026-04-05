import { useState, useEffect, useCallback } from "react";

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );
  const [supported] = useState(() => "Notification" in window);

  const requestPermission = useCallback(async () => {
    if (!supported) return "denied" as NotificationPermission;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, [supported]);

  const sendNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (permission !== "granted") return;
      new Notification(title, {
        icon: "/pwa-192x192.png",
        badge: "/pwa-192x192.png",
        ...options,
      });
    },
    [permission]
  );

  // Schedule a notification after delay (ms)
  const scheduleNotification = useCallback(
    (title: string, options: NotificationOptions, delayMs: number) => {
      if (permission !== "granted") return;
      const timer = setTimeout(() => sendNotification(title, options), delayMs);
      return () => clearTimeout(timer);
    },
    [permission, sendNotification]
  );

  return { permission, supported, requestPermission, sendNotification, scheduleNotification };
}
