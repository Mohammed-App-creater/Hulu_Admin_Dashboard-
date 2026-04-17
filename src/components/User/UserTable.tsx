import { format } from 'date-fns';
import {
  MoreHorizontal,
  Eye,
  UserCheck,
  UserX,
  Power,
  PowerOff,
  Key,
  LogOut,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useForceLogout, useResetPassword } from '../../hooks/useApi';
import { useAdminStore } from '../../stores/adminStore';
import type { User } from '../../types';
import { toast } from 'sonner';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useUserStatusToggle } from '@/hooks/useStatusToggler';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';
import { cn } from '@/lib/utils';

type UserWithWallet = User & {
  wallet?: { balance?: number };
};

function safeStr(v: string | null | undefined): string {
  return v ?? '';
}

function safeLower(v: string | null | undefined): string {
  return safeStr(v).toLowerCase();
}

function titleCaseLabel(v: string | null | undefined): string {
  const t = safeStr(v);
  if (!t) return '?';
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}

function displayName(user: User): string {
  const n = user.fullName?.trim();
  if (n) return n;
  const local = user.email?.split('@')[0];
  return local || 'User';
}

function initialsFromUser(user: User): string {
  const name = displayName(user);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase().slice(0, 2);
  }
  const one = parts[0] || name;
  return one.slice(0, 2).toUpperCase() || '?';
}

function hashSeed(user: User): string {
  return `${user.email ?? ''}${displayName(user)}`;
}

const AVATAR_PALETTE = [
  'bg-sky-100 text-sky-800',
  'bg-violet-100 text-violet-800',
  'bg-amber-100 text-amber-900',
  'bg-emerald-100 text-emerald-900',
  'bg-rose-100 text-rose-800',
  'bg-cyan-100 text-cyan-900',
  'bg-indigo-100 text-indigo-900',
];

function avatarPaletteClass(user: User): string {
  const s = hashSeed(user);
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = s.charCodeAt(i) + ((h << 5) - h);
  }
  return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
}

function formatWallet(user: UserWithWallet): string {
  const b = user.wallet?.balance;
  if (b === undefined || b === null || Number.isNaN(Number(b))) return '—';
  return `$${Number(b).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function StatusCell({ status }: { status: string | null | undefined }) {
  const s = safeLower(status);
  const dot =
    s === 'active'
      ? 'bg-[#22C55E]'
      : s === 'pending'
        ? 'bg-amber-400'
        : 'bg-gray-400';
  return (
    <div className="flex items-center gap-2">
      <span className={cn('size-2 shrink-0 rounded-full', dot)} />
      <span className="text-[#0F2240]">{titleCaseLabel(status)}</span>
    </div>
  );
}

function VerificationPlain({
  verification,
}: {
  verification: string | null | undefined;
}) {
  const x = safeLower(verification);
  if (x === 'approved' || x === 'verified')
    return <span className="text-[#0F2240]">Verified</span>;
  if (x === 'pending')
    return (
      <span className="font-medium text-[#E8A020]">Pending</span>
    );
  if (x === 'rejected')
    return <span className="font-medium text-red-600">Rejected</span>;
  return <span className="text-[#0F2240]">{titleCaseLabel(verification)}</span>;
}

const checkboxBrand =
  'border-[#D1DCF0] data-[state=checked]:border-[#1E5FA8] data-[state=checked]:bg-[#1E5FA8] data-[state=checked]:text-white';

const thClass =
  'border-0 bg-transparent px-6 pb-3 pt-0 text-xs font-semibold uppercase tracking-widest text-[#6B82A8]';

const menuContentBrand =
  'min-w-[12rem] border border-[#D1DCF0] bg-white text-[#0F2240] shadow-md';

const menuItemBrand =
  'cursor-pointer focus:bg-[#F0F4FA] focus:text-[#0F2240]';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  selectedUsers: string[];
  onSelectUser: (userId: string) => void;
  onSelectAll: (checked: boolean) => void;
}

export function UserTable({
  users,
  isLoading,
  selectedUsers,
  onSelectUser,
  onSelectAll,
}: UserTableProps) {
  const { setSelectedUser } = useAdminStore();
  const { handleStatusToggle } = useUserStatusToggle();
  const { handleApprove, handleReject } = useUserVerificationToggler();
  const resetPasswordMutation = useResetPassword();
  const forceLogoutMutation = useForceLogout();
  const [newPassword, setNewPassword] = useState<string>('');

  const forceLogout = (user: User) => {
    forceLogoutMutation.mutateAsync({
      id: user.id,
    });
  };

  const resetPassword = (user: User, pwd: string) => {
    resetPasswordMutation.mutateAsync({
      newPassword: pwd,
      id: user.id,
    });
  };

  const safeUsers = (users ?? []).filter(
    (u): u is User =>
      u != null && u.id != null && `${u.id}`.trim().length > 0
  );

  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#D1DCF0] hover:bg-transparent">
              <TableHead className={cn('w-12', thClass)} />
              <TableHead className={thClass}>User</TableHead>
              <TableHead className={thClass}>Role</TableHead>
              <TableHead className={thClass}>Status</TableHead>
              <TableHead className={thClass}>Verification</TableHead>
              <TableHead className={thClass}>Date Joined</TableHead>
              <TableHead className={thClass}>Wallet Balance</TableHead>
              <TableHead className={cn('w-12', thClass)} />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow
                key={i}
                className="border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]"
              >
                {Array.from({ length: 8 }).map((__, j) => (
                  <TableCell key={j} className="px-6 py-4">
                    <div className="h-4 rounded bg-[#F0F4FA] animate-pulse" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#D1DCF0] hover:bg-transparent">
            <TableHead className={cn('w-12 align-middle', thClass)}>
              <Checkbox
                className={checkboxBrand}
                checked={
                  selectedUsers.length === safeUsers.length &&
                  safeUsers.length > 0
                    ? true
                    : selectedUsers.length > 0 &&
                        selectedUsers.length < safeUsers.length
                      ? 'indeterminate'
                      : false
                }
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead className={thClass}>User</TableHead>
            <TableHead className={thClass}>Role</TableHead>
            <TableHead className={thClass}>Status</TableHead>
            <TableHead className={thClass}>Verification</TableHead>
            <TableHead className={thClass}>Date Joined</TableHead>
            <TableHead className={thClass}>Wallet Balance</TableHead>
            <TableHead className={cn('w-12 text-right', thClass)}>
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {safeUsers.map((user, rowIndex) => {
            const u = user as UserWithWallet;
            return (
              <TableRow
                key={user?.id ?? `user-row-${rowIndex}`}
                className="cursor-pointer border-b border-[#F0F4FA] bg-white hover:bg-[#F7F9FC]"
                onClick={() => setSelectedUser(user)}
              >
                <TableCell
                  className="px-6 py-4 align-middle"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    className={checkboxBrand}
                    checked={selectedUsers.includes(user.id)}
                    onCheckedChange={() => onSelectUser(user.id)}
                  />
                </TableCell>
                <TableCell className="px-6 py-4 align-middle">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border-0">
                      <AvatarFallback
                        className={cn(
                          'text-xs font-semibold',
                          avatarPaletteClass(user)
                        )}
                      >
                        {initialsFromUser(user)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-[#0F2240]">
                        {displayName(user)}
                      </div>
                      <div className="text-sm text-[#6B82A8]">
                        {user.email ?? ''}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4 align-middle">
                  <span className="inline-flex rounded-full border border-[#D1DCF0] px-3 py-0.5 text-xs font-medium uppercase tracking-wide text-[#0F2240]">
                    {safeStr(user.role).toUpperCase()}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-4 align-middle">
                  <StatusCell status={user.status} />
                </TableCell>
                <TableCell className="px-6 py-4 align-middle">
                  <VerificationPlain verification={user.verification} />
                </TableCell>
                <TableCell className="px-6 py-4 align-middle text-[#0F2240]">
                  {user.createdAt != null
                    ? format(new Date(user.createdAt), 'MMM dd, yyyy')
                    : '—'}
                </TableCell>
                <TableCell className="px-6 py-4 align-middle font-medium text-[#0F2240]">
                  {formatWallet(u)}
                </TableCell>
                <TableCell
                  className="px-6 py-4 text-right align-middle"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-[#0F2240] hover:rounded-lg hover:bg-[#F0F4FA]"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className={menuContentBrand}>
                      <DropdownMenuLabel className="text-[#6B82A8]">
                        Actions
                      </DropdownMenuLabel>
                      <DropdownMenuItem
                        className={menuItemBrand}
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-[#F0F4FA]" />
                      {safeLower(user.status) === 'pending' && (
                        <>
                          <DropdownMenuItem className={menuItemBrand}>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Approve User
                          </DropdownMenuItem>
                          <DropdownMenuItem className={menuItemBrand}>
                            <UserX className="mr-2 h-4 w-4" />
                            Reject User
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-[#F0F4FA]" />
                        </>
                      )}
                      <DropdownMenuItem
                        className={menuItemBrand}
                        onClick={() => handleStatusToggle(user)}
                      >
                        {safeLower(user.status) === 'active' ? (
                          <>
                            <PowerOff className="mr-2 h-4 w-4" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <Power className="mr-2 h-4 w-4" />
                            Activate
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-[#F0F4FA]" />
                      <Dialog>
                        <DialogTrigger asChild>
                          <DropdownMenuItem
                            className={menuItemBrand}
                            onSelect={(e) => e.preventDefault()}
                          >
                            <Key className="mr-2 h-4 w-4" />
                            Reset Password
                          </DropdownMenuItem>
                        </DialogTrigger>
                        <DialogContent className="border-[#D1DCF0] bg-white text-[#0F2240] sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle>Change User Password</DialogTitle>
                            <DialogDescription className="text-[#6B82A8]">
                              Enter a new password for this user.
                            </DialogDescription>
                          </DialogHeader>
                          <form className="grid gap-4">
                            <div className="grid gap-3">
                              <Label htmlFor="password" className="text-[#6B82A8]">
                                New Password
                              </Label>
                              <Input
                                id="password"
                                name="password"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="border-[#D1DCF0] bg-[#F0F4FA] text-[#0F2240]"
                              />
                            </div>
                            <DialogFooter>
                              <DialogClose asChild>
                                <Button
                                  variant="outline"
                                  className="border-[#D1DCF0] bg-white"
                                >
                                  Cancel
                                </Button>
                              </DialogClose>
                              <Button
                                className="rounded-lg bg-[#1E5FA8] hover:bg-[#163F72]"
                                onClick={(e) => {
                                  e.preventDefault();
                                  resetPassword(user, newPassword);
                                  forceLogout(user);
                                }}
                                type="submit"
                              >
                                Save changes
                              </Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>

                      {(safeLower(user.verification) === 'rejected' ||
                        safeLower(user.verification) === 'pending') && (
                        <DropdownMenuItem
                          className={menuItemBrand}
                          onClick={() => handleApprove(user)}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve Verification
                        </DropdownMenuItem>
                      )}

                      {(safeLower(user.verification) === 'approved' ||
                        safeLower(user.verification) === 'pending') && (
                        <DropdownMenuItem
                          className={menuItemBrand}
                          onClick={() => handleReject(user)}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject Verification
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuItem
                        className={menuItemBrand}
                        onClick={() => {
                          forceLogout(user);
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Force Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
