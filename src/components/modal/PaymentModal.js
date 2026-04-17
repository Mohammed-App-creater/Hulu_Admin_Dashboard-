import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { getToken } from '@/lib/Token';
import { FileUpload } from './companyModal';
import { useBanks, usePlans } from '@/hooks/useApi';
import { SelectField } from './WorkerModal';
const API_BASE = import.meta.env.VITE_API_URL;
const token = getToken();
export default function PaymentModal({ visible, onClose, onSubmit, }) {
    const [form, setForm] = useState({
        bankId: '',
        planId: '',
        amount: 0,
        referenceNo: '',
        screenshot: '',
    });
    const [uploading, setUploading] = useState(false);
    const [file, setFile] = useState(null);
    const [progress, setProgress] = useState(0);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: name === 'amount' ? Number(value) : value,
        }));
    };
    const { data: BankData } = useBanks();
    const bank = BankData;
    const safeBank = Array.isArray(bank) ? bank : bank ? [bank] : [];
    const { data: PlanData } = usePlans();
    const plan = PlanData;
    const planItems = Array.isArray(plan)
        ? plan
        : plan
            ? [plan]
            : [];
    const handleFileChange = async (e) => {
        const selected = e.target.files?.[0];
        if (!selected)
            return;
        setFile(selected);
        try {
            setUploading(true);
            setProgress(0);
            const formData = new FormData();
            formData.append('file', selected);
            const res = await fetch(`${API_BASE}/api/storage/payment-receipt`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });
            if (!res.ok) {
                const errorData = await res.json();
                toast.error(errorData.message || 'Screenshot upload failed');
                return;
            }
            const result = await res.json();
            setForm((prev) => ({ ...prev, screenshot: result.url }));
            toast.success('Screenshot uploaded successfully!');
        }
        catch (error) {
            console.error(error);
            toast.error('Upload failed');
        }
        finally {
            setUploading(false);
            setProgress(100);
        }
    };
    const handleSubmit = () => {
        if (!form.screenshot) {
            toast.error('Please upload a screenshot before submitting');
            return;
        }
        console.log('payment upload payload in the component', form);
        onSubmit(form);
        onClose();
        setForm({
            bankId: '',
            planId: '',
            amount: 0,
            referenceNo: '',
            screenshot: '',
        });
        setFile(null);
        setProgress(0);
    };
    return (_jsx(Dialog, { open: visible, onOpenChange: onClose, children: _jsxs(DialogContent, { className: "sm:max-w-lg max-h-[98vh] overflow-auto", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Create Payment" }), _jsx(DialogDescription, { children: "Fill in the details to create a new payment." })] }), _jsxs("div", { className: "grid gap-4 py-4", children: [_jsx("div", { className: "grid gap-1", children: _jsx(SelectField, { label: "Bank Id", value: form.bankId, onValueChange: (val) => setForm((prev) => ({ ...prev, bankId: val })), options: safeBank.map((c) => ({ value: c.id, label: c.name })) ?? [] }) }), _jsx("div", { className: "grid gap-1", children: _jsx(SelectField, { label: "Plan Id", value: form.planId, onValueChange: (val) => setForm((prev) => ({ ...prev, planId: val })), options: planItems.map((c) => ({ value: c.id, label: c.name })) ?? [] }) }), _jsxs("div", { className: "grid gap-1", children: [_jsx(Label, { htmlFor: "amount", children: "Amount" }), _jsx(Input, { id: "amount", name: "amount", type: "number", value: form.amount, onChange: handleChange, placeholder: "Enter Amount" })] }), _jsxs("div", { className: "grid gap-1", children: [_jsx(Label, { htmlFor: "referenceNo", children: "Reference Number" }), _jsx(Input, { id: "referenceNo", name: "referenceNo", value: form.referenceNo, onChange: handleChange, placeholder: "Enter Reference No" })] }), _jsxs("div", { className: "grid gap-1", children: [_jsx(FileUpload, { label: "Payment Screenshot", name: "screenshot", onChange: handleFileChange, file: file, multiple: false, progress: progress }), form.screenshot && (_jsx("img", { src: form.screenshot, alt: "Uploaded screenshot", className: "mt-2 rounded-md max-h-40 object-contain border" }))] })] }), _jsxs(DialogFooter, { children: [_jsx(Button, { variant: "outline", onClick: onClose, children: "Cancel" }), _jsx(Button, { onClick: handleSubmit, disabled: uploading, children: uploading ? 'Uploading...' : 'Create Payment' })] })] }) }));
}
