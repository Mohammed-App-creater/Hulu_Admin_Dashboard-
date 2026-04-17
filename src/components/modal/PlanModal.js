import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '../ui/select';
export default function PlanModal({ visible, onClose, onSubmit, initialData, }) {
    const [form, setForm] = useState({
        name: '',
        description: '',
        price: 0,
        interval: 'MONTHLY',
        features: [],
        status: 'ACTIVE',
        featureInput: '',
    });
    useEffect(() => {
        if (initialData)
            setForm({ ...initialData, featureInput: '' });
    }, [initialData]);
    if (!visible)
        return null;
    const addFeature = () => {
        if (form.featureInput?.trim()) {
            setForm({
                ...form,
                features: [...form.features, form.featureInput.trim()],
                featureInput: '',
            });
        }
    };
    const removeFeature = (index) => {
        setForm({ ...form, features: form.features.filter((_, i) => i !== index) });
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: name === 'price' ? Number(value) : value,
        }));
    };
    const handleSelectChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };
    return (_jsx("div", { className: "fixed inset-0 flex items-center justify-center bg-black/40 z-50", children: _jsxs("div", { className: "bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-2", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: initialData ? 'Edit Plan' : 'Add Plan' }), _jsxs("div", { className: "space-y-4", children: [_jsx(Input, { placeholder: "Name", type: "text", name: "name", value: form.name, onChange: handleChange }), _jsx(Input, { placeholder: "Description", type: "text", name: "description", value: form.description, onChange: handleChange }), _jsx(Input, { placeholder: "Price", name: "price", type: "number", value: form.price, onChange: handleChange }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Interval" }), _jsxs(Select, { value: form.interval, onValueChange: (value) => handleSelectChange('interval', value), required: true, children: [_jsx(SelectTrigger, { className: "mt-1 rounded-md", children: _jsx(SelectValue, { placeholder: "Interval" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "MONTHLY", children: "Monthly" }), _jsx(SelectItem, { value: "YEARLY", children: "Yearly" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Status" }), _jsxs(Select, { value: form.status, onValueChange: (value) => handleSelectChange('status', value), required: true, children: [_jsx(SelectTrigger, { className: "mt-1 rounded-md", children: _jsx(SelectValue, { placeholder: "Select a Status" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "ACTIVE", children: "Active" }), _jsx(SelectItem, { value: "INACTIVE", children: "Inactive" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-1", children: "Features" }), _jsx("div", { className: "flex gap-2 mb-2 flex-wrap", children: form.features.map((f, i) => (_jsxs("div", { className: "bg-gray-200 px-2 py-1 rounded flex items-center gap-1", children: [_jsx("span", { children: f }), _jsx("button", { onClick: () => removeFeature(i), className: "text-red-500 font-bold", children: "\u00D7" })] }, i))) }), _jsxs("div", { className: "flex gap-2", children: [_jsx("input", { type: "text", value: form.featureInput, onChange: (e) => setForm({ ...form, featureInput: e.target.value }), className: "flex-1 rounded-md border border-gray-300 p-2 focus:ring-1 focus:ring-black focus:border-black" }), _jsx(Button, { onClick: addFeature, children: "Add" })] })] })] }), _jsxs("div", { className: "flex justify-end gap-3 mt-6", children: [_jsx(Button, { variant: "outline", onClick: onClose, children: "Cancel" }), _jsx(Button, { onClick: () => onSubmit(form, initialData?.id), children: initialData ? 'Save Changes' : 'Add Plan' })] })] }) }));
}
