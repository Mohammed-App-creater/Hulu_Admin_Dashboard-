import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { useCompanies } from '@/hooks/useApi';
export default function JobDialog({ open, onOpenChange, onSubmit, isSubmitting, initialData, }) {
    const { data: companyData, isLoading } = useCompanies();
    const companies = companyData;
    console.log('companies in job dialog', companyData);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requiredSkills: [],
        jobLocation: '',
        payRate: 0,
        jobType: '',
        startDate: '',
        duration: '',
        numbersNeedWorker: 0,
        additionalInfo: '',
        companyId: '',
        status: undefined, // Initialize status as undefined for create mode
    });
    // Update form when editing or reset for create
    useEffect(() => {
        if (initialData) {
            // Edit mode: Prefill form with initialData
            setFormData({
                title: initialData.title || '',
                description: initialData.description || '',
                requiredSkills: initialData.requiredSkills || [],
                jobLocation: initialData.jobLocation || '',
                payRate: initialData.payRate || 0,
                jobType: initialData.jobType || '',
                startDate: initialData.startDate
                    ? format(parseISO(initialData.startDate), 'yyyy-MM-dd')
                    : '',
                duration: initialData.duration
                    ? format(parseISO(initialData.duration), 'yyyy-MM-dd')
                    : '',
                numbersNeedWorker: initialData.numbersNeedWorker || 0,
                additionalInfo: initialData.additionalInfo || '',
                companyId: initialData.company?.user?.id?.toString() || '',
                status: initialData.status || 'OPEN', // Default to 'OPEN' if status is undefined
            });
        }
        else {
            // Create mode: Reset form
            setFormData({
                title: '',
                description: '',
                requiredSkills: [],
                jobLocation: '',
                payRate: 0,
                jobType: '',
                startDate: '',
                duration: '',
                numbersNeedWorker: 0,
                additionalInfo: '',
                companyId: '',
                status: undefined, // No status for create
            });
        }
    }, [initialData, open]);
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: typeof prev[name] === 'number'
                ? Number(value)
                : value,
        }));
    };
    const handleSkillsChange = (e) => {
        const skills = e.target.value
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        setFormData({ ...formData, requiredSkills: skills });
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        // For create mode, exclude status if undefined
        const submitData = formData.status
            ? {
                ...formData,
                startDate: formData.startDate && new Date(formData.startDate).toISOString(),
                duration: formData.duration && new Date(formData.duration).toISOString(),
            }
            : { ...formData, status: undefined };
        if (initialData) {
            const { companyId, ...dataWithoutCompany } = submitData;
            onSubmit(dataWithoutCompany, initialData.id);
        }
        else {
            onSubmit(submitData);
        }
    };
    const isEditMode = !!initialData;
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "max-w-2xl max-h-[98vh] overflow-auto p-6 sm:rounded-lg bg-background", children: [_jsxs(DialogHeader, { className: "mb-4", children: [_jsx(DialogTitle, { className: "text-xl font-semibold", children: isEditMode ? 'Edit Job' : 'Create Job' }), _jsx(DialogDescription, { className: "text-sm text-muted-foreground", children: isEditMode
                                ? 'Update the details of the job opportunity.'
                                : 'Fill in the details to post a new job opportunity.' })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Title" }), _jsx(Input, { type: "text", name: "title", value: formData.title, onChange: handleChange, required: true, className: "mt-1 rounded-md", placeholder: "e.g., Software Engineer" })] }), !isEditMode && (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Choose Company" }), _jsxs(Select, { name: "companyId", value: formData.companyId, onValueChange: (value) => setFormData({ ...formData, companyId: value }), required: true, children: [_jsx(SelectTrigger, { className: "mt-1 rounded-md", children: _jsx(SelectValue, { placeholder: "Select a company" }) }), _jsx(SelectContent, { children: companies?.map((company) => (_jsx(SelectItem, { value: company.user.id.toString(), children: isLoading ? 'Loading...' : company.user.fullName }, company.id))) })] })] })), _jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Description" }), _jsx(Textarea, { name: "description", value: formData.description, onChange: handleChange, rows: 4, required: true, className: "mt-1 rounded-md", placeholder: "Describe the job responsibilities and requirements" })] }), _jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Required Skills (comma-separated)" }), _jsx(Input, { type: "text", value: formData.requiredSkills.join(', '), onChange: handleSkillsChange, className: "mt-1 rounded-md", placeholder: "e.g., JavaScript, React, Node.js" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Job Location" }), _jsx(Input, { type: "text", name: "jobLocation", value: formData.jobLocation, onChange: handleChange, className: "mt-1 rounded-md", placeholder: "e.g., Remote, New York, NY" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Pay Rate ($)" }), _jsx(Input, { type: "number", name: "payRate", value: formData.payRate, onChange: handleChange, min: "0", step: "0.01", className: "mt-1 rounded-md", placeholder: "e.g., 50.00" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Job Type" }), _jsx(Input, { type: "text", name: "jobType", value: formData.jobType, onChange: handleChange, className: "mt-1 rounded-md", placeholder: "e.g., Full-time, Contract" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Start Date" }), _jsx(Input, { type: "date", name: "startDate", value: formData.startDate, onChange: handleChange, className: "mt-1 rounded-md" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Duration (End Date)" }), _jsx(Input, { type: "date", name: "duration", value: formData.duration, onChange: handleChange, className: "mt-1 rounded-md" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Number of Workers Needed" }), _jsx(Input, { type: "number", name: "numbersNeedWorker", value: formData.numbersNeedWorker, onChange: handleChange, min: "0", className: "mt-1 rounded-md", placeholder: "e.g., 1" })] }), isEditMode && (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Status" }), _jsxs(Select, { name: "status", value: formData.status || 'OPEN', onValueChange: (value) => setFormData({ ...formData, status: value }), children: [_jsx(SelectTrigger, { className: "mt-1 rounded-md", children: _jsx(SelectValue, { placeholder: "Select status" }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "OPEN", children: "Open" }), _jsx(SelectItem, { value: "CLOSED", children: "Closed" })] })] })] })), _jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-muted-foreground", children: "Additional Info" }), _jsx(Textarea, { name: "additionalInfo", value: formData.additionalInfo, onChange: handleChange, rows: 3, className: "mt-1 rounded-md", placeholder: "Any additional details about the job" })] })] }), _jsxs(DialogFooter, { className: "flex gap-2 pt-4", children: [_jsx(Button, { type: "button", variant: "outline", className: "rounded-md hover:bg-muted", onClick: () => onOpenChange(false), children: "Cancel" }), _jsx(Button, { type: "submit", disabled: isSubmitting, className: "rounded-md", children: isSubmitting
                                        ? isEditMode
                                            ? 'Updating...'
                                            : 'Creating...'
                                        : isEditMode
                                            ? 'Update Job'
                                            : 'Create Job' })] })] })] }) }));
}
