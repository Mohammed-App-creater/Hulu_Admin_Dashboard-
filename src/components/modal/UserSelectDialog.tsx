import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PaginatedResponse, User } from '@/types';
import { useAdminStore } from '@/stores/adminStore';
import { useUsers } from '@/hooks/useApi';

interface UserSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (userId: string) => void;
  initialUserId?: string;
  currentPage: number;
}

export default function UserSelectDialog({
  open,
  onOpenChange,
  currentPage,
  onSelect,
  initialUserId,
}: UserSelectDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState(initialUserId || '');

  const { userFilters } = useAdminStore();

  const {
    data: fetchedData,
    isLoading,
    error,
    refetch,
  } = useUsers({
    ...userFilters,
    page: currentPage,
    limit: 10,
  });

  const fetchedUser = fetchedData as PaginatedResponse<User>;

  const users = fetchedUser?.data.items;

  useEffect(() => {
    setSelectedUserId(initialUserId || '');
  }, [initialUserId, open]);

  const handleConfirm = () => {
    const user = users.find((u) => u.id === selectedUserId);
    if (user) onSelect(user.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6 sm:rounded-lg">
        <DialogHeader>
          <DialogTitle>Select User</DialogTitle>
          <DialogDescription>
            Choose a user from the list below.
          </DialogDescription>
        </DialogHeader>

        <Select
          value={selectedUserId}
          onValueChange={setSelectedUserId}
          required
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a user" />
          </SelectTrigger>
          <SelectContent>
            {users?.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                {user.fullName} {user.email ? `(${user.email})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
          -
        </Select>

        <DialogFooter className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedUserId}>
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
