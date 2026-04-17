import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Banknote,
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  PlusCircle,
  Receipt,
  Search,
  Settings,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

function getInitials(name: string | undefined | null): string {
  if (!name) return 'A';
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || 'A';
}

const UserDropDown = () => {
  const logout = useAuthStore((state) => state.logout);
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useTheme();

  return (
    <DropdownMenuContent
      className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
      side="bottom"
      align="end"
      sideOffset={4}
    >
      <DropdownMenuLabel className="p-0 font-normal">
        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <Avatar className="h-8 w-8 rounded-lg">
            <AvatarImage src="/admin-avatar.png" alt="Admin" />
            <AvatarFallback className="rounded-lg">
              {getInitials(user?.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">{user?.fullName}</span>
            <span className="truncate text-xs text-muted-foreground">
              {user?.email}
            </span>
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={toggleTheme}>
        {theme === 'light' ? <Moon /> : <Sun />}
        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem>
        <Settings />
        Settings
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => logout()}>
        <LogOut />
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
};

const NotificationsBell = () => {
  const { notifications, unreadCount, fetchNotifications, subscribeToStream } =
    useNotificationStore();

  useEffect(() => {
    fetchNotifications();
    subscribeToStream();
  }, [fetchNotifications, subscribeToStream]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative rounded-xl p-2 text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] hover:text-[#0F2240]"
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#1E5FA8]" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            You're all caught up.
          </div>
        ) : (
          notifications.slice(0, 6).map((n) => (
            <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5">
              <span className="text-sm font-medium text-[#0F2240]">
                {n.title}
              </span>
              {n.message && (
                <span className="text-xs text-muted-foreground">
                  {n.message}
                </span>
              )}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { setCurrentPage } = useAdminStore();
  const { user } = useAuthStore();

  useEffect(() => {
    setCurrentPage(location.pathname);
  }, [location.pathname, setCurrentPage]);

  const initials = getInitials(user?.fullName);

  return (
    <SidebarProvider
      defaultOpen={true}
      style={
        {
          '--sidebar-width': '220px',
          '--sidebar-width-icon': '60px',
        } as React.CSSProperties
      }
    >
      <Sidebar collapsible="icon" className="border-r-0 bg-[#0F2240]">
        <SidebarHeader className="mb-2 border-b border-white/10 bg-[#0F2240] px-5 py-5 group-data-[collapsible=icon]:px-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#1E5FA8] p-2">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-base font-bold text-white">
                Hulu Connect
              </p>
              <p className="truncate text-xs text-white/50">Admin Panel</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="flex-1 overflow-hidden bg-[#0F2240] px-3 py-3 group-data-[collapsible=icon]:pl-2 group-data-[collapsible=icon]:pr-3">
          {navigationItems.map((group) => (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel className="mb-1 mt-4 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35">
                {group.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const isActive = location.pathname === item.url;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={item.title}
                          className="mx-0 gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/65 transition-all hover:bg-white/10 hover:text-white data-[active=true]:bg-[#1E5FA8] data-[active=true]:text-white data-[active=true]:shadow-sm group-data-[collapsible=icon]:justify-center"
                        >
                          <Link to={item.url}>
                            <item.icon />
                            <span className="group-data-[collapsible=icon]:hidden">
                              {item.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter className="border-t border-white/10 bg-[#0F2240] px-3 py-3 group-data-[collapsible=icon]:px-2">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E5FA8] text-sm font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-medium text-white">
                {user?.fullName ?? 'Admin'}
              </p>
              <p className="truncate text-xs text-white/45">
                {user?.email ?? ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => useAuthStore.getState().logout()}
              className="shrink-0 text-white/40 transition-colors hover:text-white/80 group-data-[collapsible=icon]:hidden"
              aria-label="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b border-[#E8EFF8] bg-white px-6 shadow-[0_1px_3px_rgba(15,34,64,0.06)]">
          <SidebarTrigger className="rounded-lg p-2 text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] hover:text-[#0F2240]" />

          <div className="flex max-w-md flex-1 items-center gap-2 rounded-xl border border-[#E8EFF8] bg-[#F0F4FA] px-4 py-2">
            <Search size={15} className="text-[#6B82A8]" />
            <input
              type="search"
              placeholder="Search users, jobs, companies..."
              className="w-full bg-transparent text-sm text-[#0F2240] placeholder-[#6B82A8] outline-none"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <NotificationsBell />

            <div className="mx-1 h-6 w-px bg-[#E8EFF8]" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-1.5 transition-colors hover:bg-[#F0F4FA]"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E5FA8] text-sm font-bold text-white">
                    {initials}
                  </div>
                  <span className="text-sm font-medium text-[#0F2240]">
                    {user?.fullName ?? 'Admin'}
                  </span>
                  <ChevronDown size={14} className="text-[#6B82A8]" />
                </button>
              </DropdownMenuTrigger>
              <UserDropDown />
            </DropdownMenu>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4 pt-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
