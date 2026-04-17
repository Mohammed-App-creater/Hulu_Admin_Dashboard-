import { format } from 'date-fns';
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  Copy,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import type { User, Wallet } from '../types';
import { toast } from 'sonner';
import { useState } from 'react';
import {
  useApproveUser,
  useReferralAnalytics,
  useRejectUser,
  useWallet,
} from '@/hooks/useApi';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';

const pillBase =
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium';

function sheetStatusPill(status: string) {
  const s = status.toLowerCase();
  if (s === 'active')
    return `${pillBase} border-emerald-200 bg-[#E6F4EA] text-[#1A7F3C]`;
  if (s === 'inactive')
    return `${pillBase} border-red-200 bg-[#FEE8E8] text-[#C0392B]`;
  if (s === 'pending')
    return `${pillBase} border-amber-200 bg-[#FEF9E7] text-[#B7770D]`;
  return `${pillBase} border-border bg-muted text-muted-foreground`;
}

function sheetVerificationPill(v: string) {
  const x = v.toLowerCase();
  if (x === 'approved')
    return `${pillBase} border-emerald-200 bg-[#E6F4EA] text-[#1A7F3C]`;
  if (x === 'rejected')
    return `${pillBase} border-red-200 bg-[#FEE8E8] text-[#C0392B]`;
  if (x === 'pending')
    return `${pillBase} border-amber-200 bg-[#FEF9E7] text-[#B7770D]`;
  if (x === 'unverified')
    return `${pillBase} border-border bg-muted text-muted-foreground`;
  return `${pillBase} border-border bg-muted text-muted-foreground`;
}

function sheetRolePill(_role: string) {
  return `${pillBase} border-[#E8F0FB] bg-[#E8F0FB] text-[#1E5FA8]`;
}

interface UserDetailsProps {
  user: User | null;
  open: boolean;
  onClose: () => void;
}

export function UserDetails({ user, open, onClose }: UserDetailsProps) {
  const [showTransactions, setShowTransactions] = useState(false);
  const { handleApprove, handleReject } = useUserVerificationToggler();

  const { data, isSuccess: isUserTransaction } = useWallet(user?.id ?? '');

  const UserTransaction = data;

  if (!user) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast('Copied', {
      description: `${label} copied to clipboard.`,
    });
  };

  const getInitials = (email: string | null | undefined) => {
    const c = email?.trim()?.charAt(0);
    return (c && c.length > 0 ? c : '?').toUpperCase();
  };

  // buttons config
  const verification = (user.verification ?? '').toLowerCase();
  const actionButtons: Record<string, React.ReactNode> = {
    pending: (
      <>
        <Button className="flex-1" onClick={() => handleApprove(user)}>
          Approve
        </Button>
        <Button
          variant="destructive"
          className="flex-1"
          onClick={() => handleReject(user)}
        >
          Reject
        </Button>
      </>
    ),
    approved: (
      <Button
        variant="destructive"
        className="flex-1"
        onClick={() => handleReject(user)}
      >
        Reject
      </Button>
    ),
    rejected: (
      <Button className="flex-1" onClick={() => handleApprove(user)}>
        Approve
      </Button>
    ),
  };

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) onClose();
        }}
      >
        <SheetContent className="w-[600px] border-border bg-card text-foreground sm:max-w-[600px] overflow-y-auto pb-10 shadow-[var(--shadow)]">
          <SheetHeader>
            <SheetTitle className="text-foreground">User Details</SheetTitle>
            {/* <SheetDescription>
            Comprehensive information about {user.firstname} {user.lastName}
          </SheetDescription> */}
          </SheetHeader>

          <div className="space-y-6 mt-6">
            {/* Profile Section */}
            <Card className="rounded-[12px] border border-border bg-[var(--bg-card-alt)] shadow-[var(--shadow)]">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border border-border">
                    {/* <AvatarImage src={user.profileImage || '/placeholder.svg'} /> */}
                    <AvatarFallback className="bg-[var(--bg-card-alt)] text-lg text-muted-foreground">
                      {getInitials(user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    {/* <CardTitle className="text-xl">
                    {user.firstName} {user.lastName}
                  </CardTitle> */}
                    <CardDescription className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      {user.email}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground"
                        onClick={() => copyToClipboard(user.email, 'Email')}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </CardDescription>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className={sheetStatusPill(user.status ?? '')}>
                      {user.status.charAt(0).toUpperCase() +
                        user.status.slice(1)}
                    </span>
                    <span className={sheetRolePill(user.role ?? '')}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Basic Information */}
            <Card className="rounded-[12px] border border-border bg-[var(--bg-card-alt)] shadow-[var(--shadow)]">
              <CardHeader>
                <CardTitle className="text-foreground">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      User ID
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="rounded border border-border bg-[var(--bg-card-alt)] px-2 py-1 text-sm text-foreground">
                        {user.id}
                      </code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground"
                        onClick={() => copyToClipboard(user.id, 'User ID')}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Verification Status
                    </label>
                    <div>
                      <span
                        className={sheetVerificationPill(
                          user.verification ?? ''
                        )}
                      >
                        {user.verification.charAt(0).toUpperCase() +
                          user.verification.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* {user.phone && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Phone
                  </label>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span>{user.phone}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => copyToClipboard(user.phone!, 'Phone')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )} */}

                {/* {user.address && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Address
                  </label>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5" />
                    <div>
                      <div>{user.address.street}</div>
                      <div>
                        {user.address.city}, {user.address.state}{' '}
                        {user.address.zipCode}
                      </div>
                      <div>{user.address.country}</div>
                    </div>
                  </div>
                </div>
              )} */}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Date Joined
                    </label>
                    <div className="flex items-center gap-2 text-foreground">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>
                        {format(new Date(user.createdAt), 'MMM dd, yyyy')}
                      </span>
                    </div>
                  </div>
                  {/* {user.lastLogin && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Last Login
                    </label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {format(new Date(user.lastLogin), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                  </div>
                )} */}
                </div>
              </CardContent>
            </Card>

            {/* Referral Information */}
            <Card className="rounded-[12px] border border-border bg-[var(--bg-card-alt)] shadow-[var(--shadow)]">
              <CardHeader>
                <CardTitle className="text-foreground">Referral Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Referral Code
                  </label>
                  <div className="flex items-center gap-2">
                    <code className="rounded border border-border bg-[var(--bg-card-alt)] px-2 py-1 font-mono text-sm text-foreground">
                      {user.referralCode}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground"
                      onClick={() =>
                        copyToClipboard(user.referralCode, 'Referral code')
                      }
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {user.referredBy && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Referred By
                    </label>
                    <div className="flex items-center gap-2 text-foreground">
                      <Users className="h-4 w-4 text-primary" />
                      <code className="rounded border border-border bg-[var(--bg-card-alt)] px-2 py-1 text-sm">
                        {user.referredBy}
                      </code>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Wallet Information */}
            {/* <Card>
            <CardHeader>
              <CardTitle>Wallet Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Current Balance
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-lg font-semibold">
                      ${user.wallet.balance.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Escrow Balance
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-lg font-semibold">
                      ${user.wallet.escrowBalance.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Total Earnings
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-lg font-semibold text-green-600">
                      ${user.wallet.totalEarnings.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Total Spent
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-lg font-semibold text-red-600">
                      ${user.wallet.totalSpent.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Last Updated
                </label>
                <div>
                  {format(
                    new Date(user.wallet.lastUpdated),
                    'MMM dd, yyyy HH:mm'
                  )}
                </div>
              </div>
            </CardContent>
          </Card> */}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              {/* <Button variant="outline" className="flex-1 bg-transparent">
              Edit User
            </Button> */}

              {UserTransaction && (
                <Button
                  variant="outline"
                  className="flex-1 border-border bg-[var(--bg-card-alt)] text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground"
                  onClick={() => setShowTransactions(true)}
                >
                  View Transactions
                </Button>
              )}

              {actionButtons[verification] ?? null}
            </div>
          </div>
        </SheetContent>
      </Sheet>
      {/* Transactions Modal */}
      <Dialog open={showTransactions} onOpenChange={setShowTransactions}>
        <DialogContent className="max-w-2xl border-border bg-card text-foreground">
          <DialogHeader>
            <DialogTitle className="text-foreground">User Transactions</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {!UserTransaction?.transactions ||
            UserTransaction.transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No transactions found
              </p>
            ) : (
              // <div className="space-y-2">
              //   {UserTransaction.transactions.map((tx, idx) => (
              //     <Card key={idx}>
              //       <CardContent className="p-3 flex justify-between">
              //         <div>
              //           <p className="font-medium">{tx.type}</p>
              //           <p className="text-xs text-muted-foreground">
              //             {format(new Date(tx.createdAt), 'MMM dd, yyyy HH:mm')}
              //           </p>
              //         </div>
              //         <p
              //           className={`font-semibold ${
              //             tx.amount > 0 ? 'text-green-600' : 'text-red-600'
              //           }`}
              //         >
              //           {tx.amount > 0 ? '+' : '-'}${Math.abs(tx.amount)}
              //         </p>
              //       </CardContent>
              //     </Card>
              //   ))}
              // </div>
              <div> on development</div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
