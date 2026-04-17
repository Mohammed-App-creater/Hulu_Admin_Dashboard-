import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { useAdminStore } from '@/stores/adminStore';
import { useUsers } from '@/hooks/useApi';
export default function UserSelectDialog({ open, onOpenChange, currentPage, onSelect, initialUserId, onSubmit, }) {
    const [selectedUserId, setSelectedUserId] = useState(initialUserId || '');
    const { userFilters } = useAdminStore();
    const { data: fetchedData, isLoading, error, refetch, } = useUsers({
        ...userFilters,
    });
    const fetchedUser = fetchedData;
    const users = fetchedUser?.data.items;
    useEffect(() => {
        setSelectedUserId(initialUserId || '');
    }, [initialUserId, open]);
    const handleConfirm = () => {
        const user = users.find((u) => u.id === selectedUserId);
        if (user)
            onSelect(user.id);
        onSubmit();
    };
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "max-w-md p-6 sm:rounded-lg", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Select User" }), _jsx(DialogDescription, { children: "Choose a user from the list below." })] }), _jsxs(Select, { value: selectedUserId, onValueChange: setSelectedUserId, required: true, children: [_jsx(SelectTrigger, { className: "w-full", children: _jsx(SelectValue, { placeholder: "Select a user" }) }), _jsx(SelectContent, { children: users?.map((user) => (_jsxs(SelectItem, { value: user.id, children: [user.fullName, " ", user.email ? `(${user.email})` : ''] }, user.id))) }), "-"] }), _jsxs(DialogFooter, { className: "mt-4 flex justify-end gap-2", children: [_jsx(Button, { variant: "outline", onClick: () => onOpenChange(false), children: "Cancel" }), _jsx(Button, { onClick: handleConfirm, disabled: !selectedUserId, children: "Confirm" })] })] }) }));
}
