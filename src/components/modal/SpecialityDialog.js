import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
export function SpecialityDialog({ open, onOpenChange, specialities, selected, onChange, }) {
    const toggleSpeciality = (id, checked) => {
        if (checked) {
            onChange([...selected, id]);
        }
        else {
            onChange(selected.filter((s) => s !== id));
        }
    };
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "max-w-lg max-h-[90vh] overflow-y-auto", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Select Specialities" }) }), _jsx("div", { className: "space-y-2", children: specialities?.map((s) => (_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(Checkbox, { checked: selected.includes(s.id), onCheckedChange: (checked) => toggleSpeciality(s.id, Boolean(checked)) }), _jsx("span", { className: "text-sm", children: s.name })] }, s.id))) }), _jsx(DialogFooter, { children: _jsx(Button, { type: "button", onClick: () => onOpenChange(false), children: "Done" }) })] }) }));
}
