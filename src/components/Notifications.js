import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { useNotificationStore } from '@/stores/notificationStore';
export function Notifications() {
    const { notifications, unreadCount, fetchNotifications, subscribeToStream, markAsRead, } = useNotificationStore();
    const [open, setOpen] = useState(false);
    useEffect(() => {
        fetchNotifications();
        subscribeToStream();
        // unmount cleanup handled in store if needed
    }, [fetchNotifications, subscribeToStream]);
    return (_jsxs(DropdownMenu, { open: open, onOpenChange: setOpen, children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsxs(Button, { variant: "outline", size: "icon", className: "relative border-border bg-card text-foreground shadow-none hover:bg-[var(--bg-page)]", children: [_jsx(Bell, { className: "h-4 w-4" }), unreadCount > 0 && (_jsx(Badge, { className: "absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs text-white bg-red-500", children: unreadCount }))] }) }), _jsxs(DropdownMenuContent, { className: "w-80", align: "end", children: [_jsx(DropdownMenuLabel, { children: "Notifications" }), _jsx(DropdownMenuSeparator, {}), notifications.length === 0 && (_jsx("div", { className: "px-3 py-6 text-sm text-muted-foreground text-center", children: "You're all caught up." })), notifications.slice(0, 10).map((n) => (_jsxs(DropdownMenuItem, { className: `flex flex-col items-start gap-1 ${n.isRead ? 'opacity-70' : ''}`, onClick: () => markAsRead(n.id), children: [_jsxs("div", { className: "w-full flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-sm", children: n.title || 'Notification' }), _jsx("span", { className: "text-[10px] text-muted-foreground", children: new Date(n.createdAt).toLocaleString() })] }), _jsx("div", { className: "text-xs text-muted-foreground line-clamp-2", children: n.message })] }, n.id))), notifications.length > 10 && (_jsx("div", { className: "px-3 py-2 text-center text-xs text-muted-foreground", children: "Showing latest 10" }))] })] }));
}
