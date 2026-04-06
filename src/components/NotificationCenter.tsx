import { useState } from "react";
import { Bell, Check, CheckCheck, Trash2, BookOpen, ListTodo, Target, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotifications, useMarkNotificationRead, useMarkAllRead } from "@/hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";

const typeIcons: Record<string, React.ElementType> = {
  study: BookOpen,
  task: ListTodo,
  habit: Target,
  achievement: Sparkles,
  system: Bell,
};

const NotificationCenter = () => {
  const { data: notifications = [] } = useNotifications();
  const unreadCount = notifications.filter((notification) => !notification.is_read).length;
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllRead();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all"
    ? notifications
    : filter === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications.filter((n) => n.type === filter);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative shrink-0" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-3 border-b border-border">
          <h3 className="font-semibold text-sm">Notifications</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7"
              onClick={() => markAllRead.mutate()}
            >
              <CheckCheck className="h-3 w-3 mr-1" /> Mark all read
            </Button>
          )}
        </div>

        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent h-9 px-3">
            <TabsTrigger value="all" className="text-xs h-7 px-2">All</TabsTrigger>
            <TabsTrigger value="unread" className="text-xs h-7 px-2">Unread</TabsTrigger>
            <TabsTrigger value="study" className="text-xs h-7 px-2">Study</TabsTrigger>
            <TabsTrigger value="task" className="text-xs h-7 px-2">Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-0">
            <ScrollArea className="h-72">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                  <Bell className="h-8 w-8 mb-2 opacity-30" />
                  <p className="text-sm">No notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filtered.map((notif) => {
                    const Icon = typeIcons[notif.type] || Bell;
                    return (
                      <button
                        key={notif.id}
                        className={`w-full text-left p-3 hover:bg-muted/50 transition-colors flex gap-3 ${
                          !notif.is_read ? "bg-primary/5" : ""
                        }`}
                        onClick={() => {
                          if (!notif.is_read) markRead.mutate(notif.id);
                        }}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          !notif.is_read ? "bg-primary/10" : "bg-muted"
                        }`}>
                          <Icon className={`h-4 w-4 ${!notif.is_read ? "text-primary" : "text-muted-foreground"}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm leading-tight ${!notif.is_read ? "font-medium" : ""}`}>
                            {notif.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                          </p>
                        </div>
                        {!notif.is_read && (
                          <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationCenter;
