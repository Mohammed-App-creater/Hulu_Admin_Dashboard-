import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { DollarSign, Plus, Minus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { useAdjustWalletBalance, useUsers } from '../../hooks/useApi';
import { useMemo, useState } from 'react';
import { useAdminStore } from '@/stores/adminStore';
export function WalletBalanceAdjustment({ open, onClose, }) {
    const [adjustmentType, setAdjustmentType] = useState('DEPOSIT');
    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [userId, setUserId] = useState('');
    const currentBalance = 2500;
    const adjustBalance = useAdjustWalletBalance();
    // fetch the user
    const { userFilters } = useAdminStore();
    const { data: fetchedData, isLoading: isLoadingUser } = useUsers({
        ...userFilters,
    });
    const fetchedUser = fetchedData;
    const users = fetchedUser?.data.items;
    // handle button
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId || !amount || !adjustmentType) {
            toast('Error', {
                description: 'Please fill in all required fields.',
            });
            return;
        }
        const adjustmentAmount = Number.parseFloat(amount);
        if (isNaN(adjustmentAmount) || adjustmentAmount <= 0) {
            toast('Error', {
                description: 'Please enter a valid amount.',
            });
            return;
        }
        const finalAmount = adjustmentType === 'WITHDRAWAL' ? -adjustmentAmount : adjustmentAmount;
        setIsLoading(true);
        const payload = {
            userId,
            amount: finalAmount,
            type: adjustmentType,
        };
        console.log('payload ', payload);
        try {
            await adjustBalance.mutateAsync(payload);
            toast('Balance Adjusted', {
                description: `Wallet balance has been ${adjustmentType === 'DEPOSIT' ? 'increased' : 'decreased'} by $${adjustmentAmount.toFixed(2)}.`,
            });
            // Reset form
            setAmount('');
            setUserId('');
            setAdjustmentType('DEPOSIT');
            onClose();
        }
        catch (error) {
            toast('Error', {
                description: 'Failed to adjust wallet balance. Please try again.',
            });
        }
        finally {
            setIsLoading(false);
        }
    };
    const newBalance = useMemo(() => {
        const adjustmentAmount = Number.parseFloat(amount) || 0;
        const finalAmount = adjustmentType === 'DEPOSIT' ? -adjustmentAmount : adjustmentAmount;
        return currentBalance + finalAmount;
    }, [currentBalance, amount, adjustmentType]);
    return (_jsx(Dialog, { open: open, onOpenChange: onClose, children: _jsxs(DialogContent, { className: "sm:max-w-[425px]", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Adjust Wallet Balance" }), _jsx(DialogDescription, { children: "Manually adjust the user's wallet balance. This action will be logged for audit purposes." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "adjustment-type", children: "Select User" }), _jsxs(Select, { value: userId, onValueChange: setUserId, required: true, children: [_jsx(SelectTrigger, { className: "w-full", children: _jsx(SelectValue, { placeholder: "Select a user" }) }), _jsx(SelectContent, { children: isLoadingUser ? (_jsx(SelectItem, { value: "null", children: "loading users...." })) : (users?.map((user) => (_jsxs(SelectItem, { value: user.id, children: [user.fullName, " ", user.email ? `(${user.email})` : ''] }, user.id)))) }), "-"] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { children: "Current Balance" }), _jsxs("div", { className: "flex items-center gap-2 p-3 bg-muted rounded-md", children: [_jsx(DollarSign, { className: "h-4 w-4 text-muted-foreground" }), _jsxs("span", { className: "font-medium", children: ["$", currentBalance.toLocaleString()] })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "adjustment-type", children: "Adjustment Type" }), _jsxs(Select, { value: adjustmentType, onValueChange: (value) => setAdjustmentType(value), required: true, children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "DEPOSIT", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Plus, { className: "h-4 w-4 text-green-600" }), "Add to Balance"] }) }), _jsx(SelectItem, { value: "WITHDRAWAL", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Minus, { className: "h-4 w-4 text-red-600" }), "Subtract from Balance"] }) })] })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "amount", children: "Amount ($)" }), _jsx(Input, { id: "amount", type: "number", step: "0.01", min: "0", placeholder: "0.00", value: amount, onChange: (e) => setAmount(e.target.value), required: true })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { children: "New Balance (Preview)" }), _jsxs("div", { className: "flex items-center gap-2 p-3 bg-muted rounded-md", children: [_jsx(DollarSign, { className: "h-4 w-4 text-muted-foreground" }), _jsxs("span", { className: `font-medium ${newBalance < 0 ? 'text-red-600' : 'text-green-600'}`, children: ["$", newBalance.toLocaleString()] })] })] }), _jsxs(DialogFooter, { children: [_jsx(Button, { type: "button", variant: "outline", onClick: onClose, children: "Cancel" }), _jsx(Button, { type: "submit", disabled: isLoading, children: isLoading ? 'Processing...' : 'Adjust Balance' })] })] })] }) }));
}
