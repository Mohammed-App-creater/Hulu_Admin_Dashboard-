import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
export function WorkTypeDialog({ open, onOpenChange, workTypes, selected, onChange, }) {
    const toggleWorkType = (id, checked) => {
        if (checked) {
            onChange([...selected, id]);
        }
        else {
            onChange(selected.filter((w) => w !== id));
        }
    };
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "max-w-lg max-h-[90vh] overflow-y-auto", children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Select Work Types" }) }), _jsx("div", { className: "space-y-2", children: workTypes?.map((w) => (_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(Checkbox, { checked: selected.includes(w.id), onCheckedChange: (checked) => toggleWorkType(w.id, Boolean(checked)) }), _jsx("span", { className: "text-sm", children: w.name })] }, w.id))) }), _jsx(DialogFooter, { children: _jsx(Button, { type: "button", onClick: () => onOpenChange(false), children: "Done" }) })] }) }));
}
