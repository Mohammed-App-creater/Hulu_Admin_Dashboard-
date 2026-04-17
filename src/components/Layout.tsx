import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  MapPin,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Banknote,
  Receipt,
  CreditCard,
  PlusCircle,
  Sun,
  Moon,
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Notifications } from '@/components/Notifications';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAdminStore } from '../stores/adminStore';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/theme-provider';

//dropdown for user
const UserDropDown = () => {
  // logout
  const logout = useAuthStore((state) => state.logout);

  // user
  const { user } = useAuthStore();

  // theme
  const { theme, toggleTheme } = useTheme();

  return (
    <>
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
                {user?.fullName?.charAt(0)?.toUpperCase() ?? ''}
                {user?.fullName?.charAt(1)?.toUpperCase() ?? ''}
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
    </>
  );
};

const navigationItems = [
  {
    title: 'Overview',
    items: [
      {
        title: 'Dashboard',
        url: '/',
        icon: LayoutDashboard,
      },
      {
        title: 'Analytics',
        url: '/analytics',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'Management',
    items: [
      {
        title: 'Users',
        url: '/users',
        icon: Users,
        badge: '1.2k',
      },
      {
        title: 'Workers',
        url: '/workers',
        icon: Briefcase,
        badge: '850',
      },
      {
        title: 'Companies',
        url: '/companies',
        icon: Building2,
        badge: '400',
      },
      {
        title: 'Jobs',
        url: '/jobs',
        icon: MapPin,
        badge: '156',
      },
    ],
  },
  {
    title: 'Job Assignment',
    items: [
      {
        title: 'Assign Job',
        url: '/job-assignment',
        icon: PlusCircle,
      },
    ],
  },
  {
    title: 'Financial',
    items: [
      {
        title: 'Banks',
        url: '/banks',
        icon: Banknote,
      },
      {
        title: 'Payment Receipt',
        url: '/payment-receipt',
        icon: Receipt,
      },
      {
        title: 'Wallet Overview',
        url: '/wallet',
        icon: Wallet,
      },
    ],
  },

  {
    title: 'Subscription',
    items: [
      {
        title: 'Subscription Plan',
        url: '/subscription-plan',
        icon: CreditCard,
      },
    ],
  },
];

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { setCurrentPage } = useAdminStore();
  const { user } = useAuthStore();

  useEffect(() => {
    const currentPath = location.pathname;
    setCurrentPage(currentPath);
  }, [location.pathname, setCurrentPage]);

  return (
    <SidebarProvider>
      <Sidebar variant="inset">
        <SidebarHeader className="border-b border-white/10">
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <LayoutDashboard className="size-4" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold text-[var(--text-white)]">
                Hulu Panel
              </span>
              <span className="truncate text-xs text-white/55">
                Platform Management
              </span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          {navigationItems.map((group) => (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                {group.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location.pathname === item.url}
                        tooltip={item.title}
                        className="rounded-lg text-white/75 hover:bg-white/[0.08] hover:text-white data-[active=true]:bg-[#1E5FA8] data-[active=true]:text-white"
                      >
                        <Link to={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                          {/* {item.badge && (
                            <Badge
                              variant="secondary"
                              className="ml-auto text-xs"
                            >
                              {item.badge}
                            </Badge>
                          )} */}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter className="border-t border-white/10 bg-black/20">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage src="/admin-avatar.png" alt="Admin" />
                      <AvatarFallback className="rounded-lg">
                        {user?.fullName?.charAt(0)?.toUpperCase() ?? ''}
                        {user?.fullName?.charAt(1)?.toUpperCase() ?? ''}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {user?.fullName}
                      </span>
                      <span className="truncate text-xs text-white/70">
                        {user?.email}
                      </span>
                    </div>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <UserDropDown />
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      {/* nav in side the board */}
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border bg-[var(--bg-header)] shadow-[var(--shadow-header)] transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1 text-foreground" />
            <div className="h-4 w-px bg-border" />
            <div className="flex flex-1 items-center gap-4">
               <div className="relative flex-1 max-w-md">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search users, jobs, companies..."
                  className="w-full border-border bg-[var(--bg-input)] pl-8 text-foreground placeholder:text-muted-foreground"
                />
              </div> 
            </div>
          </div>
          <div className="ml-auto px-4">
            <div className="flex items-center gap-2">
              <Notifications />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full text-foreground"
                  >
                    <Avatar className="h-8 w-8 border border-border">
                      <AvatarImage src="/admin-avatar.png" alt="Admin" />
                      <AvatarFallback>
                        {user?.fullName?.charAt(0)?.toUpperCase() ?? ''}
                        {user?.fullName?.charAt(1)?.toUpperCase() ?? ''}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <UserDropDown />
              </DropdownMenu>
            </div>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
