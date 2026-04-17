import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '../ui/select';
export default function BankModal({ visible, onClose, onSubmit, initialData, }) {
    const [form, setForm] = useState({
        name: '',
        accountName: '',
        accountNo: '',
        status: 'ACTIVE',
        type: 'BANK',
    });
    // For inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };
    // For select
    // Generic select handler
    const handleSelectChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };
    useEffect(() => {
        if (initialData)
            setForm(initialData);
    }, [initialData]);
    const handleSubmit = () => {
        if (initialData) {
            onSubmit(form, initialData.id);
        }
        onSubmit(form);
        onClose();
    };
    if (!visible)
        return null;
    return (_jsx("div", { className: "fixed inset-0 flex items-center justify-center bg-black/40 z-50", children: _jsxs("div", { className: "bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-2", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: initialData ? 'Edit Bank' : 'Add Bank' }), _jsxs("div", { className: "space-y-4", children: [_jsx(Input, { placeholder: "Bank Name", type: "text", name: "name", value: form.name, onChange: handleChange }), _jsx(Input, { placeholder: "Account Name", type: "text", name: "accountName", value: form.accountName, onChange: handleChange }), _jsx(Input, { placeholder: "Account No", type: "text", name: "accountNo", value: form.accountNo, onChange: handleChange }), _jsxs("div", { className: "flex gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Status" }), _jsxs(Select, { value: form.status, onValueChange: (value) => handleSelectChange('status', value), required: true, children: [_jsx(SelectTrigger, { className: "mt-1 rounded-md", children: _jsx(SelectValue, { placeholder: "Select a Status" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "ACTIVE", children: "Active" }), _jsx(SelectItem, { value: "INACTIVE", children: "Inactive" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Bank Type" }), _jsxs(Select, { value: form.type, onValueChange: (value) => handleSelectChange('type', value), required: true, children: [_jsx(SelectTrigger, { className: "mt-1 rounded-md", children: _jsx(SelectValue, { placeholder: "Select a Bank Type" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "BANK", children: "Bank" }), _jsx(SelectItem, { value: "WALLET", children: "Wallet" })] })] })] })] })] }), _jsxs("div", { className: "flex justify-end gap-3 mt-6", children: [_jsx(Button, { variant: "outline", onClick: onClose, children: "Cancel" }), _jsx(Button, { onClick: handleSubmit, children: initialData ? 'Save Changes' : 'Add Bank' })] })] }) }));
}
