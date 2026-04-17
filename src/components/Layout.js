import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Banknote, Bell, Briefcase, Building2, ChevronDown, CreditCard, LayoutDashboard, LogOut, MapPin, Moon, PlusCircle, Receipt, Search, Settings, Sun, Users, Wallet, } from 'lucide-react';
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, } from '@/components/ui/sidebar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAdminStore } from '../stores/adminStore';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/theme-provider';
import { useNotificationStore } from '@/stores/notificationStore';
const navigationItems = [
    {
        title: 'Overview',
        items: [
            { title: 'Dashboard', url: '/', icon: LayoutDashboard },
            { title: 'Analytics', url: '/analytics', icon: BarChart3 },
        ],
    },
    {
        title: 'Management',
        items: [
            { title: 'Users', url: '/users', icon: Users },
            { title: 'Workers', url: '/workers', icon: Briefcase },
            { title: 'Companies', url: '/companies', icon: Building2 },
            { title: 'Jobs', url: '/jobs', icon: MapPin },
        ],
    },
    {
        title: 'Job Assignment',
        items: [{ title: 'Assign Job', url: '/job-assignment', icon: PlusCircle }],
    },
    {
        title: 'Financial',
        items: [
            { title: 'Banks', url: '/banks', icon: Banknote },
            { title: 'Payment Receipt', url: '/payment-receipt', icon: Receipt },
            { title: 'Wallet Overview', url: '/wallet', icon: Wallet },
        ],
    },
    {
        title: 'Subscription',
        items: [
            { title: 'Subscription Plan', url: '/subscription-plan', icon: CreditCard },
        ],
    },
];
function getInitials(name) {
    if (!name)
        return 'A';
    const parts = name.trim().split(/\s+/).slice(0, 2);
    return parts.map((p) => p.charAt(0).toUpperCase()).join('') || 'A';
}
const UserDropDown = () => {
    const logout = useAuthStore((state) => state.logout);
    const { user } = useAuthStore();
    const { theme, toggleTheme } = useTheme();
    return (_jsxs(DropdownMenuContent, { className: "w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg", side: "bottom", align: "end", sideOffset: 4, children: [_jsx(DropdownMenuLabel, { className: "p-0 font-normal", children: _jsxs("div", { className: "flex items-center gap-2 px-1 py-1.5 text-left text-sm", children: [_jsxs(Avatar, { className: "h-8 w-8 rounded-lg", children: [_jsx(AvatarImage, { src: "/admin-avatar.png", alt: "Admin" }), _jsx(AvatarFallback, { className: "rounded-lg", children: getInitials(user?.fullName) })] }), _jsxs("div", { className: "grid flex-1 text-left text-sm leading-tight", children: [_jsx("span", { className: "truncate font-semibold", children: user?.fullName }), _jsx("span", { className: "truncate text-xs text-muted-foreground", children: user?.email })] })] }) }), _jsx(DropdownMenuSeparator, {}), _jsxs(DropdownMenuItem, { onClick: toggleTheme, children: [theme === 'light' ? _jsx(Moon, {}) : _jsx(Sun, {}), theme === 'light' ? 'Dark Mode' : 'Light Mode'] }), _jsx(DropdownMenuSeparator, {}), _jsxs(DropdownMenuItem, { children: [_jsx(Settings, {}), "Settings"] }), _jsx(DropdownMenuSeparator, {}), _jsxs(DropdownMenuItem, { onClick: () => logout(), children: [_jsx(LogOut, {}), "Log out"] })] }));
};
const NotificationsBell = () => {
    const { notifications, unreadCount, fetchNotifications, subscribeToStream } = useNotificationStore();
    useEffect(() => {
        fetchNotifications();
        subscribeToStream();
    }, [fetchNotifications, subscribeToStream]);
    return (_jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsxs("button", { type: "button", className: "relative rounded-xl p-2 text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] hover:text-[#0F2240]", "aria-label": "Notifications", children: [_jsx(Bell, { size: 18 }), unreadCount > 0 && (_jsx("span", { className: "absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#1E5FA8]" }))] }) }), _jsxs(DropdownMenuContent, { className: "w-80", align: "end", children: [_jsx(DropdownMenuLabel, { children: "Notifications" }), _jsx(DropdownMenuSeparator, {}), notifications.length === 0 ? (_jsx("div", { className: "px-3 py-6 text-center text-sm text-muted-foreground", children: "You're all caught up." })) : (notifications.slice(0, 6).map((n) => (_jsxs(DropdownMenuItem, { className: "flex flex-col items-start gap-0.5", children: [_jsx("span", { className: "text-sm font-medium text-[#0F2240]", children: n.title }), n.message && (_jsx("span", { className: "text-xs text-muted-foreground", children: n.message }))] }, n.id))))] })] }));
};
export function Layout({ children }) {
    const location = useLocation();
    const { setCurrentPage } = useAdminStore();
    const { user } = useAuthStore();
    useEffect(() => {
        setCurrentPage(location.pathname);
    }, [location.pathname, setCurrentPage]);
    const initials = getInitials(user?.fullName);
    return (_jsxs(SidebarProvider, { defaultOpen: true, style: {
            '--sidebar-width': '220px',
            '--sidebar-width-icon': '60px',
        }, children: [_jsxs(Sidebar, { collapsible: "icon", className: "border-r-0 bg-[#0F2240]", children: [_jsx(SidebarHeader, { className: "mb-2 border-b border-white/10 bg-[#0F2240] px-5 py-5 group-data-[collapsible=icon]:px-3", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "rounded-xl bg-[#1E5FA8] p-2", children: _jsx(Building2, { className: "h-5 w-5 text-white" }) }), _jsxs("div", { className: "min-w-0 flex-1 group-data-[collapsible=icon]:hidden", children: [_jsx("p", { className: "truncate text-base font-bold text-white", children: "Hulu Connect" }), _jsx("p", { className: "truncate text-xs text-white/50", children: "Admin Panel" })] })] }) }), _jsx(SidebarContent, { className: "flex-1 overflow-hidden bg-[#0F2240] px-3 py-3 group-data-[collapsible=icon]:pl-2 group-data-[collapsible=icon]:pr-3", children: navigationItems.map((group) => (_jsxs(SidebarGroup, { children: [_jsx(SidebarGroupLabel, { className: "mb-1 mt-4 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35", children: group.title }), _jsx(SidebarGroupContent, { children: _jsx(SidebarMenu, { children: group.items.map((item) => {
                                            const isActive = location.pathname === item.url;
                                            return (_jsx(SidebarMenuItem, { children: _jsx(SidebarMenuButton, { asChild: true, isActive: isActive, tooltip: item.title, className: "mx-0 gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/65 transition-all hover:bg-white/10 hover:text-white data-[active=true]:bg-[#1E5FA8] data-[active=true]:text-white data-[active=true]:shadow-sm group-data-[collapsible=icon]:justify-center", children: _jsxs(Link, { to: item.url, children: [_jsx(item.icon, {}), _jsx("span", { className: "group-data-[collapsible=icon]:hidden", children: item.title })] }) }) }, item.title));
                                        }) }) })] }, group.title))) }), _jsx(SidebarFooter, { className: "border-t border-white/10 bg-[#0F2240] px-3 py-3 group-data-[collapsible=icon]:px-2", children: _jsxs("div", { className: "flex items-center gap-3 rounded-xl bg-white/5 p-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2", children: [_jsx("div", { className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E5FA8] text-sm font-bold text-white", children: initials }), _jsxs("div", { className: "min-w-0 flex-1 group-data-[collapsible=icon]:hidden", children: [_jsx("p", { className: "truncate text-sm font-medium text-white", children: user?.fullName ?? 'Admin' }), _jsx("p", { className: "truncate text-xs text-white/45", children: user?.email ?? '' })] }), _jsx("button", { type: "button", onClick: () => useAuthStore.getState().logout(), className: "shrink-0 text-white/40 transition-colors hover:text-white/80 group-data-[collapsible=icon]:hidden", "aria-label": "Log out", children: _jsx(LogOut, { size: 16 }) })] }) }), _jsx(SidebarRail, {})] }), _jsxs(SidebarInset, { children: [_jsxs("header", { className: "flex h-14 items-center gap-4 border-b border-[#E8EFF8] bg-white px-6 shadow-[0_1px_3px_rgba(15,34,64,0.06)]", children: [_jsx(SidebarTrigger, { className: "rounded-lg p-2 text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] hover:text-[#0F2240]" }), _jsxs("div", { className: "flex max-w-md flex-1 items-center gap-2 rounded-xl border border-[#E8EFF8] bg-[#F0F4FA] px-4 py-2", children: [_jsx(Search, { size: 15, className: "text-[#6B82A8]" }), _jsx("input", { type: "search", placeholder: "Search users, jobs, companies...", className: "w-full bg-transparent text-sm text-[#0F2240] placeholder-[#6B82A8] outline-none" })] }), _jsxs("div", { className: "ml-auto flex items-center gap-2", children: [_jsx(NotificationsBell, {}), _jsx("div", { className: "mx-1 h-6 w-px bg-[#E8EFF8]" }), _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsxs("button", { type: "button", className: "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-1.5 transition-colors hover:bg-[#F0F4FA]", children: [_jsx("div", { className: "flex h-8 w-8 items-center justify-center rounded-full bg-[#1E5FA8] text-sm font-bold text-white", children: initials }), _jsx("span", { className: "text-sm font-medium text-[#0F2240]", children: user?.fullName ?? 'Admin' }), _jsx(ChevronDown, { size: 14, className: "text-[#6B82A8]" })] }) }), _jsx(UserDropDown, {})] })] })] }), _jsx("div", { className: "flex flex-1 flex-col gap-4 p-4 pt-4", children: children })] })] }));
}
