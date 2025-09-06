import { DollarSign, Plus, Minus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAdjustWalletBalance, useUsers } from '../../hooks/useApi';
import { useMemo, useState } from 'react';
import { PaginatedResponse, User } from '@/types';
import { useAdminStore } from '@/stores/adminStore';

interface WalletBalanceAdjustmentProps {
  open: boolean;
  onClose: () => void;
}

export function WalletBalanceAdjustment({
  open,
  onClose,
}: WalletBalanceAdjustmentProps) {
  const [adjustmentType, setAdjustmentType] = useState<
    'DEPOSIT' | 'WITHDRAWAL'
  >('DEPOSIT');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState('');

  const currentBalance = 2500;

  const adjustBalance = useAdjustWalletBalance();

  // fetch the user
  const { userFilters } = useAdminStore();

  const { data: fetchedData, isLoading: isLoadingUser } = useUsers({
    ...userFilters,
  });

  const fetchedUser = fetchedData as PaginatedResponse<User>;

  const users = fetchedUser?.data.items;

  // handle button
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userId || !amount || !adjustmentType) {
      toast('Error', {
        description: 'Please fill in all required fields.',
      });
      return;
    }

    const adjustmentAmount = Number.parseFloat(amount);
    if (isNaN(adjustmentAmount) || adjustmentAmount <= 0) {
      toast('Error', {
        description: 'Please enter a valid amount.',
      });
      return;
    }

    const finalAmount =
      adjustmentType === 'WITHDRAWAL' ? -adjustmentAmount : adjustmentAmount;

    setIsLoading(true);

    const payload = {
      userId,
      amount: finalAmount,
      type: adjustmentType,
    };

    console.log('payload ', payload);

    try {
      await adjustBalance.mutateAsync(payload);

      toast('Balance Adjusted', {
        description: `Wallet balance has been ${
          adjustmentType === 'DEPOSIT' ? 'increased' : 'decreased'
        } by $${adjustmentAmount.toFixed(2)}.`,
      });

      // Reset form
      setAmount('');
      setUserId('');
      setAdjustmentType('DEPOSIT');
      onClose();
    } catch (error) {
      toast('Error', {
        description: 'Failed to adjust wallet balance. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const newBalance = useMemo(() => {
    const adjustmentAmount = Number.parseFloat(amount) || 0;
    const finalAmount =
      adjustmentType === 'DEPOSIT' ? -adjustmentAmount : adjustmentAmount;
    return currentBalance + finalAmount;
  }, [currentBalance, amount, adjustmentType]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adjust Wallet Balance</DialogTitle>
          <DialogDescription>
            Manually adjust the user's wallet balance. This action will be
            logged for audit purposes.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="adjustment-type">Select User</Label>
            <Select value={userId} onValueChange={setUserId} required>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a user" />
              </SelectTrigger>
              <SelectContent>
                {isLoadingUser ? (
                  <SelectItem value="null">loading users....</SelectItem>
                ) : (
                  users?.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.fullName} {user.email ? `(${user.email})` : ''}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
              -
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Current Balance</Label>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">
                ${currentBalance.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="adjustment-type">Adjustment Type</Label>
            <Select
              value={adjustmentType}
              onValueChange={(value: 'DEPOSIT' | 'WITHDRAWAL') =>
                setAdjustmentType(value)
              }
              required
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DEPOSIT">
                  <div className="flex items-center gap-2">
                    <Plus className="h-4 w-4 text-green-600" />
                    Add to Balance
                  </div>
                </SelectItem>
                <SelectItem value="WITHDRAWAL">
                  <div className="flex items-center gap-2">
                    <Minus className="h-4 w-4 text-red-600" />
                    Subtract from Balance
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>New Balance (Preview)</Label>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span
                className={`font-medium ${
                  newBalance < 0 ? 'text-red-600' : 'text-green-600'
                }`}
              >
                ${newBalance.toLocaleString()}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Adjust Balance'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
