import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { format } from 'date-fns';
import { Mail, Calendar, Users, Copy, } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useState } from 'react';
import { useWallet, } from '@/hooks/useApi';
import { useUserVerificationToggler } from '@/hooks/useUserVerificationToggler';
const pillBase = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium';
function sheetStatusPill(status) {
    const s = status.toLowerCase();
    if (s === 'active')
        return `${pillBase} border-emerald-200 bg-[#E6F4EA] text-[#1A7F3C]`;
    if (s === 'inactive')
        return `${pillBase} border-red-200 bg-[#FEE8E8] text-[#C0392B]`;
    if (s === 'pending')
        return `${pillBase} border-amber-200 bg-[#FEF9E7] text-[#B7770D]`;
    return `${pillBase} border-border bg-muted text-muted-foreground`;
}
function sheetVerificationPill(v) {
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
function sheetRolePill(_role) {
    return `${pillBase} border-[#E8F0FB] bg-[#E8F0FB] text-[#1E5FA8]`;
}
export function UserDetails({ user, open, onClose }) {
    const [showTransactions, setShowTransactions] = useState(false);
    const { handleApprove, handleReject } = useUserVerificationToggler();
    const { data, isSuccess: isUserTransaction } = useWallet(user?.id ?? '');
    const UserTransaction = data;
    if (!user)
        return null;
    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text);
        toast('Copied', {
            description: `${label} copied to clipboard.`,
        });
    };
    const getInitials = (email) => {
        const c = email?.trim()?.charAt(0);
        return (c && c.length > 0 ? c : '?').toUpperCase();
    };
    // buttons config
    const verification = (user.verification ?? '').toLowerCase();
    const actionButtons = {
        pending: (_jsxs(_Fragment, { children: [_jsx(Button, { className: "flex-1", onClick: () => handleApprove(user), children: "Approve" }), _jsx(Button, { variant: "destructive", className: "flex-1", onClick: () => handleReject(user), children: "Reject" })] })),
        approved: (_jsx(Button, { variant: "destructive", className: "flex-1", onClick: () => handleReject(user), children: "Reject" })),
        rejected: (_jsx(Button, { className: "flex-1", onClick: () => handleApprove(user), children: "Approve" })),
    };
    return (_jsxs(_Fragment, { children: [_jsx(Sheet, { open: open, onOpenChange: (nextOpen) => {
                    if (!nextOpen)
                        onClose();
                }, children: _jsxs(SheetContent, { className: "w-[600px] border-border bg-card text-foreground sm:max-w-[600px] overflow-y-auto pb-10 shadow-[var(--shadow)]", children: [_jsx(SheetHeader, { children: _jsx(SheetTitle, { className: "text-foreground", children: "User Details" }) }), _jsxs("div", { className: "space-y-6 mt-6", children: [_jsx(Card, { className: "rounded-[12px] border border-border bg-[var(--bg-card-alt)] shadow-[var(--shadow)]", children: _jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsx(Avatar, { className: "h-16 w-16 border border-border", children: _jsx(AvatarFallback, { className: "bg-[var(--bg-card-alt)] text-lg text-muted-foreground", children: getInitials(user.email) }) }), _jsx("div", { className: "flex-1", children: _jsxs(CardDescription, { className: "flex items-center gap-2 text-muted-foreground", children: [_jsx(Mail, { className: "h-4 w-4" }), user.email, _jsx(Button, { variant: "ghost", size: "icon", className: "h-6 w-6 text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground", onClick: () => copyToClipboard(user.email, 'Email'), children: _jsx(Copy, { className: "h-3 w-3" }) })] }) }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("span", { className: sheetStatusPill(user.status ?? ''), children: user.status.charAt(0).toUpperCase() +
                                                                user.status.slice(1) }), _jsx("span", { className: sheetRolePill(user.role ?? ''), children: user.role.charAt(0).toUpperCase() + user.role.slice(1) })] })] }) }) }), _jsxs(Card, { className: "rounded-[12px] border border-border bg-[var(--bg-card-alt)] shadow-[var(--shadow)]", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-foreground", children: "Basic Information" }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "User ID" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("code", { className: "rounded border border-border bg-[var(--bg-card-alt)] px-2 py-1 text-sm text-foreground", children: user.id }), _jsx(Button, { variant: "ghost", size: "icon", className: "h-6 w-6 text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground", onClick: () => copyToClipboard(user.id, 'User ID'), children: _jsx(Copy, { className: "h-3 w-3" }) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Verification Status" }), _jsx("div", { children: _jsx("span", { className: sheetVerificationPill(user.verification ?? ''), children: user.verification.charAt(0).toUpperCase() +
                                                                            user.verification.slice(1) }) })] })] }), _jsx("div", { className: "grid grid-cols-2 gap-4", children: _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Date Joined" }), _jsxs("div", { className: "flex items-center gap-2 text-foreground", children: [_jsx(Calendar, { className: "h-4 w-4 text-primary" }), _jsx("span", { children: format(new Date(user.createdAt), 'MMM dd, yyyy') })] })] }) })] })] }), _jsxs(Card, { className: "rounded-[12px] border border-border bg-[var(--bg-card-alt)] shadow-[var(--shadow)]", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-foreground", children: "Referral Information" }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Referral Code" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("code", { className: "rounded border border-border bg-[var(--bg-card-alt)] px-2 py-1 font-mono text-sm text-foreground", children: user.referralCode }), _jsx(Button, { variant: "ghost", size: "icon", className: "h-6 w-6 text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground", onClick: () => copyToClipboard(user.referralCode, 'Referral code'), children: _jsx(Copy, { className: "h-3 w-3" }) })] })] }), user.referredBy && (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Referred By" }), _jsxs("div", { className: "flex items-center gap-2 text-foreground", children: [_jsx(Users, { className: "h-4 w-4 text-primary" }), _jsx("code", { className: "rounded border border-border bg-[var(--bg-card-alt)] px-2 py-1 text-sm", children: user.referredBy })] })] }))] })] }), _jsxs("div", { className: "flex gap-2 pt-4", children: [UserTransaction && (_jsx(Button, { variant: "outline", className: "flex-1 border-border bg-[var(--bg-card-alt)] text-muted-foreground hover:bg-[var(--bg-page)] hover:text-foreground", onClick: () => setShowTransactions(true), children: "View Transactions" })), actionButtons[verification] ?? null] })] })] }) }), _jsx(Dialog, { open: showTransactions, onOpenChange: setShowTransactions, children: _jsxs(DialogContent, { className: "max-w-2xl border-border bg-card text-foreground", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { className: "text-foreground", children: "User Transactions" }) }), _jsx("div", { className: "space-y-4", children: !UserTransaction?.transactions ||
                                UserTransaction.transactions.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No transactions found" })) : (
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
                            _jsx("div", { children: " on development" })) })] }) })] }));
}
