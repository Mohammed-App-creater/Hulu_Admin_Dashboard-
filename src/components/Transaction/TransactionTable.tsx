import { format } from 'date-fns';
import { ArrowUpRight, ArrowDownLeft, RefreshCw } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useAdminStore } from '../../stores/adminStore';
import type { ApiWalletResponse, Transaction } from '../../types';

interface TransactionTableProps {
  transactions: (Transaction & { user: ApiWalletResponse['user'] })[];
  isLoading: boolean;
  selectedTransactions: string[];
  onSelectTransaction: (transactionId: string) => void;
  onSelectAll: (checked: boolean) => void;
}

export function TransactionTable({
  transactions,
  isLoading,
  selectedTransactions,
  onSelectTransaction,
  onSelectAll,
}: TransactionTableProps) {
  const { setSelectedTransaction } = useAdminStore();

  const getTypeBadge = (type: string) => {
    const normalizedType = type.toUpperCase();

    const colors = {
      DEPOSIT:
        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      WITHDRAW: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      TRANSFER: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    } as const;

    return (
      <Badge className={colors[normalizedType as keyof typeof colors] || ''}>
        {normalizedType.charAt(0) + normalizedType.slice(1).toLowerCase()}
      </Badge>
    );
  };

  const getTransactionIcon = (type: string) => {
    const normalizedType = type.toUpperCase();

    switch (normalizedType) {
      case 'DEPOSIT':
      case 'REFUND':
      case 'REFERRAL_BONUS':
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />;
      case 'WITHDRAW':
      case 'PAYMENT':
      case 'FEE':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      default:
        return <RefreshCw className="h-4 w-4 text-blue-600" />;
    }
  };

  const formatAmount = (amount: number, type: string) => {
    const normalizedType = type.toUpperCase();

    switch (normalizedType) {
      case 'DEPOSIT':
      case 'REFUND':
      case 'REFERRAL_BONUS':
        return (
          <span className="font-medium text-green-600">
            +${amount.toLocaleString()}
          </span>
        );
      default:
        return (
          <span className="font-medium text-red-600">
            -${amount.toLocaleString()}
          </span>
        );
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={
                  selectedTransactions.length === transactions.length &&
                  transactions.length > 0
                    ? true
                    : selectedTransactions.length > 0 &&
                      selectedTransactions.length < transactions.length
                    ? 'indeterminate'
                    : false
                }
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead>Transaction</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Checkbox disabled />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                  </TableCell>
                  <TableCell>
                    <div className="h-6 w-20 bg-muted animate-pulse rounded" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                  </TableCell>
                  <TableCell>
                    <div className="h-6 w-20 bg-muted animate-pulse rounded" />
                  </TableCell>
                </TableRow>
              ))
            : transactions.map((transaction) => (
                <TableRow
                  key={transaction.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedTransaction(transaction)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedTransactions.includes(transaction.id)}
                      onCheckedChange={() =>
                        onSelectTransaction(transaction.id)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <div className="font-medium">
                          #{transaction.id.slice(0, 8)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Wallet: {transaction.walletId}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {transaction.user.fullName}
                    </div>
                  </TableCell>
                  <TableCell>{getTypeBadge(transaction.type)}</TableCell>
                  <TableCell>
                    {formatAmount(transaction.amount, transaction.type)}
                  </TableCell>
                  <TableCell>
                    {format(
                      new Date(transaction.createdAt),
                      'MMM dd, yyyy HH:mm'
                    )}
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
