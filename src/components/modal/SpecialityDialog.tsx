import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

interface SpecialityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  specialities: { id: string; name: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

export function SpecialityDialog({
  open,
  onOpenChange,
  specialities,
  selected,
  onChange,
}: SpecialityDialogProps) {
  const toggleSpeciality = (id: string, checked: boolean) => {
    if (checked) {
      onChange([...selected, id]);
    } else {
      onChange(selected.filter((s) => s !== id));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Specialities</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          {specialities?.map((s) => (
            <div key={s.id} className="flex items-center space-x-2">
              <Checkbox
                checked={selected.includes(s.id)}
                onCheckedChange={(checked) =>
                  toggleSpeciality(s.id, Boolean(checked))
                }
              />
              <span className="text-sm">{s.name}</span>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
