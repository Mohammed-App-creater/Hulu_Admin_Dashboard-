import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

interface WorkTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workTypes: { id: string; name: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

export function WorkTypeDialog({
  open,
  onOpenChange,
  workTypes,
  selected,
  onChange,
}: WorkTypeDialogProps) {
  const toggleWorkType = (id: string, checked: boolean) => {
    if (checked) {
      onChange([...selected, id]);
    } else {
      onChange(selected.filter((w) => w !== id));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Work Types</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          {workTypes?.map((w) => (
            <div key={w.id} className="flex items-center space-x-2">
              <Checkbox
                checked={selected.includes(w.id)}
                onCheckedChange={(checked) =>
                  toggleWorkType(w.id, Boolean(checked))
                }
              />
              <span className="text-sm">{w.name}</span>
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
