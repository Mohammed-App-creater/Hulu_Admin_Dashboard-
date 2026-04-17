import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useNotificationStore } from '@/stores/notificationStore';

export function Notifications() {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    subscribeToStream,
    markAsRead,
  } = useNotificationStore();

  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
    subscribeToStream();
    // unmount cleanup handled in store if needed
  }, [fetchNotifications, subscribeToStream]);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative border-border bg-card text-foreground shadow-none hover:bg-[var(--bg-page)]">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs text-white bg-red-500">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 && (
          <div className="px-3 py-6 text-sm text-muted-foreground text-center">
            You're all caught up.
          </div>
        )}
        {notifications.slice(0, 10).map((n) => (
          <DropdownMenuItem
            key={n.id}
            className={`flex flex-col items-start gap-1 ${
              n.isRead ? 'opacity-70' : ''
            }`}
            onClick={() => markAsRead(n.id)}
          >
            <div className="w-full flex items-center justify-between">
              <span className="font-medium text-sm">{n.title || 'Notification'}</span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="text-xs text-muted-foreground line-clamp-2">
              {n.message}
            </div>
          </DropdownMenuItem>
        ))}
        {notifications.length > 10 && (
          <div className="px-3 py-2 text-center text-xs text-muted-foreground">
            Showing latest 10
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


