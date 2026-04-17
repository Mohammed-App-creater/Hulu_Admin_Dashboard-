import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { useWorkerCategories, useWorkerRoles, useWorkerSpecialities, useWorkerWorkTypes, } from '@/hooks/useApi';
import { WorkTypeDialog } from './WorkTypeDialog';
import { SpecialityDialog } from './SpecialityDialog';
export default function RegisterWorkerDialog({ open, onOpenChange, onSubmit, isSubmitting, initialData, isCreate, workerId, }) {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        categoryId: '',
        professionalRole: '',
        experience: '',
        skills: [],
        portfolio: [],
        specialityIds: [],
        workTypeIds: [],
        role: '',
        availability: { days: '', time: '' },
        id: workerId,
    });
    const [editAvailability, setEditAvailability] = useState({
        days: {
            monday: false,
            tuesday: false,
            wednesday: false,
            thursday: false,
            friday: false,
            saturday: false,
            sunday: false,
        },
        time: [],
    });
    const [specialityDialogOpen, setSpecialityDialogOpen] = useState(false);
    const [workTypeDialogOpen, setWorkTypeDialogOpen] = useState(false);
    // -------------------- Fetch Select Data --------------------
    const { data: categories } = useWorkerCategories();
    const { data: roles } = useWorkerRoles();
    const { data: specialities } = useWorkerSpecialities();
    const { data: workType } = useWorkerWorkTypes();
    const categoriesData = categories;
    const rolesData = roles;
    const specialitiesData = specialities;
    const workTypeData = workType;
    // -------------------- Load initial data --------------------
    useEffect(() => {
        if (initialData)
            setFormData(initialData);
    }, [initialData, open]);
    // -------------------- Handlers --------------------
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };
    const handleDayChange = (day) => {
        if (isCreate) {
            const daysArray = formData.availability.days
                ? formData.availability.days.split(',').map((d) => d.trim())
                : [];
            const updatedDays = daysArray.includes(day)
                ? daysArray.filter((d) => d !== day)
                : [...daysArray, day];
            setFormData((prev) => ({
                ...prev,
                availability: { ...prev.availability, days: updatedDays.join(',') },
            }));
        }
        else {
            setEditAvailability((prev) => ({
                ...prev,
                days: { ...prev.days, [day]: !prev.days[day] },
            }));
        }
    };
    const handleTimeChange = (time) => {
        if (isCreate) {
            const timeArray = formData.availability.time
                ? formData.availability.time.split(',').map((t) => t.trim())
                : [];
            const updatedTime = timeArray.includes(time)
                ? timeArray.filter((t) => t !== time)
                : [...timeArray, time];
            setFormData((prev) => ({
                ...prev,
                availability: { ...prev.availability, time: updatedTime.join(',') },
            }));
        }
        else {
            setEditAvailability((prev) => {
                const isSelected = prev.time.includes(time);
                return {
                    ...prev,
                    time: isSelected
                        ? prev.time.filter((t) => t !== time)
                        : [...prev.time, time],
                };
            });
        }
    };
    // -------------------- Submit --------------------
    const handleSubmit = (e) => {
        e.preventDefault();
        if (isCreate) {
            const payload = {
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role: formData.role,
                categoryId: formData.categoryId,
                professionalRole: formData.professionalRole,
                skills: formData.skills,
                specialityIds: formData.specialityIds,
                workTypeIds: formData.workTypeIds,
                portfolio: formData.portfolio,
                experience: formData.experience,
                availability: {
                    days: formData.availability.days,
                    time: formData.availability.time,
                },
            };
            console.log('this is a payload for create a worker', payload);
            onSubmit(payload);
        }
        else {
            const payload = {
                skills: formData.skills,
                portfolio: formData.portfolio,
                categoryId: formData.categoryId,
                professionalRole: formData.professionalRole,
                experience: formData.experience,
                availability: editAvailability,
                id: workerId,
            };
            console.log('this is a payload for update a worker', payload);
            onSubmit(payload);
        }
    };
    // -------------------- Render --------------------
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "max-w-3xl max-h-[95vh] overflow-y-auto p-6 sm:rounded-lg", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: isCreate ? 'Register Worker' : 'Edit Worker' }), _jsx(DialogDescription, { children: isCreate
                                ? 'Fill in the details to register a new worker.'
                                : 'Update the worker profile details.' })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [isCreate && (_jsxs(_Fragment, { children: [_jsx(InputField, { label: "Full Name", name: "fullName", value: formData.fullName, onChange: handleChange, required: true }), _jsx(InputField, { label: "Email", name: "email", value: formData.email, onChange: handleChange, required: true, type: "email" }), _jsx(InputField, { label: "Password", name: "password", value: formData.password, onChange: handleChange, required: true, type: "password" }), _jsx(InputField, { label: "Phone Number", name: "phone", value: formData.phone, onChange: handleChange, required: true }), _jsx(SelectField, { label: "Role", value: formData.role, onValueChange: (val) => setFormData((prev) => ({ ...prev, role: val })), options: [
                                                { value: 'ADMIN', label: 'Admin' },
                                                { value: 'WORKER', label: 'Worker' },
                                                { value: 'COMPANY', label: 'Company' },
                                            ] })] })), _jsx(SelectField, { label: "Professional Role", value: formData.professionalRole, onValueChange: (val) => setFormData((prev) => ({ ...prev, professionalRole: val })), options: rolesData?.map((r) => ({ value: r.id, label: r.name })) ?? [] }), _jsx(SelectField, { label: "Category", value: formData.categoryId ?? '', onValueChange: (val) => setFormData((prev) => ({ ...prev, categoryId: val })), options: categoriesData?.map((c) => ({ value: c.id, label: c.name })) ??
                                        [] }), _jsx(InputField, { label: "Experience", name: "experience", value: formData.experience, onChange: handleChange }), _jsx(ArrayInputField, { label: "Skills", value: formData.skills, onChange: (vals) => setFormData((prev) => ({ ...prev, skills: vals })) }), _jsx(ArrayInputField, { label: "Portfolio Links", value: formData.portfolio, onChange: (vals) => setFormData((prev) => ({ ...prev, portfolio: vals })) }), isCreate && (_jsxs(_Fragment, { children: [_jsx(DialogSelectField, { label: "Specialities", selected: formData.specialityIds, onOpenChange: setSpecialityDialogOpen, open: specialityDialogOpen, options: specialitiesData, onChange: (newIds) => setFormData((prev) => ({ ...prev, specialityIds: newIds })) }), _jsx(DialogSelectField, { label: "Work Types", selected: formData.workTypeIds, onOpenChange: setWorkTypeDialogOpen, open: workTypeDialogOpen, options: workTypeData, onChange: (newIds) => setFormData((prev) => ({ ...prev, workTypeIds: newIds })) })] })), _jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: "Availability Days" }), _jsx("div", { className: "mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2", children: [
                                                'monday',
                                                'tuesday',
                                                'wednesday',
                                                'thursday',
                                                'friday',
                                                'saturday',
                                                'sunday',
                                            ].map((day) => (_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(Checkbox, { checked: isCreate
                                                            ? formData.availability.days.split(',').includes(day)
                                                            : editAvailability.days[day], onCheckedChange: () => handleDayChange(day) }), _jsx("span", { className: "capitalize text-sm", children: day })] }, day))) })] }), _jsxs("div", { className: "sm:col-span-2 mt-2", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: "Availability Time" }), _jsx("div", { className: "mt-2 flex space-x-4", children: ['morning', 'afternoon', 'evening'].map((time) => (_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(Checkbox, { checked: isCreate
                                                            ? formData.availability.time
                                                                .split(',')
                                                                .includes(time)
                                                            : editAvailability.time.includes(time), onCheckedChange: () => handleTimeChange(time) }), _jsx("span", { className: "capitalize text-sm", children: time })] }, time))) })] })] }), _jsxs(DialogFooter, { className: "mt-4 flex justify-end gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => onOpenChange(false), children: "Cancel" }), _jsx(Button, { type: "submit", disabled: isSubmitting, children: isSubmitting
                                        ? isCreate
                                            ? 'Registering...'
                                            : 'Updating...'
                                        : isCreate
                                            ? 'Register Worker'
                                            : 'Update Worker' })] })] }), _jsx(SpecialityDialog, { open: specialityDialogOpen, onOpenChange: setSpecialityDialogOpen, specialities: specialitiesData, selected: formData.specialityIds, onChange: (ids) => setFormData((prev) => ({ ...prev, specialityIds: ids })) }), _jsx(WorkTypeDialog, { open: workTypeDialogOpen, onOpenChange: setWorkTypeDialogOpen, workTypes: workTypeData, selected: formData.workTypeIds, onChange: (ids) => setFormData((prev) => ({ ...prev, workTypeIds: ids })) })] }) }));
}
// -------------------- Reusable Components --------------------
const InputField = ({ label, name, value, onChange, type = 'text', required = false, }) => (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: label }), _jsx(Input, { type: type, name: name, value: value, onChange: onChange, required: required, className: "mt-1" })] }));
export const SelectField = ({ label, value, onValueChange, options, }) => (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: label }), _jsxs(Select, { value: value, onValueChange: onValueChange, children: [_jsx(SelectTrigger, { className: "mt-1", children: _jsx(SelectValue, { placeholder: `Select ${label}` }) }), _jsx(SelectContent, { children: options.map((opt) => (_jsx(SelectItem, { value: opt.value, children: opt.label }, opt.value))) })] })] }));
const DialogSelectField = ({ label, selected, onChange, open, onOpenChange, options, }) => (_jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: label }), _jsx(Button, { type: "button", variant: "outline", className: "mt-1 w-full justify-between", onClick: () => onOpenChange(true), children: selected.length > 0 ? `${selected.length} selected` : `Select ${label}` })] }));
const ArrayInputField = ({ label, value, onChange, }) => (_jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: label }), _jsx(Input, { type: "text", value: value.join(', '), onChange: (e) => onChange(e.target.value.split(',').map((v) => v.trim())), className: "mt-1" })] }));
