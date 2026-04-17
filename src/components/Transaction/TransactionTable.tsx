import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useAdminStore } from '../../stores/adminStore';
import type { ApiWalletResponse, Transaction } from '../../types';

interface TransactionTableProps {
  transactions: (Transaction & { user: ApiWalletResponse['user'] })[];
  isLoading: boolean;
  selectedTransactions: string[];
  onSelectTransaction: (transactionId: string) => void;
}

export function TransactionTable({
  transactions,
  isLoading,
  selectedTransactions,
  onSelectTransaction,
}: TransactionTableProps) {
  const { setSelectedTransaction } = useAdminStore();

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#D1DCF0] bg-[#F7F9FC]">
            {['TRANSACTION', 'USER', 'TYPE', 'AMOUNT', 'DATE'].map((header) => (
              <th
                key={header}
                className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-[#6B82A8]"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index} className="border-b border-[#F0F4FA]">
                <td className="px-6 py-4">
                  <div className="h-10 w-44 animate-pulse rounded bg-[#F0F4FA]" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-8 w-40 animate-pulse rounded bg-[#F0F4FA]" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-6 w-24 animate-pulse rounded-full bg-[#F0F4FA]" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-6 w-24 animate-pulse rounded bg-[#F0F4FA]" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-6 w-40 animate-pulse rounded bg-[#F0F4FA]" />
                </td>
              </tr>
            ))
          ) : transactions.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-10 text-center text-sm text-[#6B82A8]">
                No transactions found.
              </td>
            </tr>
          ) : (
            transactions.map((transaction) => {
              const isPositive = isPositiveTransactionType(transaction.type);
              const userName = getUserName(transaction);
              const userInitials = getInitials(userName);
              const isSelected = selectedTransactions.includes(transaction.id);

              return (
                <tr
                  key={transaction.id}
                  className={`cursor-pointer border-b border-[#F0F4FA] hover:bg-[#F7F9FC] ${
                    isSelected ? 'bg-[#F7F9FC]' : 'bg-white'
                  }`}
                  onClick={() => {
                    setSelectedTransaction(transaction);
                    onSelectTransaction(transaction.id);
                  }}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full p-1.5 ${
                          isPositive
                            ? 'bg-[#E6F4EA] text-[#1A7F3C]'
                            : 'bg-[#FEE8E8] text-[#C0392B]'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#0F2240]">
                          #{(transaction.id || '').slice(0, 8)}
                        </p>
                        <p className="text-xs text-[#6B82A8]">
                          {(transaction.walletId || '').slice(0, 16)}...
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                        style={{ backgroundColor: getAvatarColor(userName) }}
                      >
                        {userInitials}
                      </span>
                      <p className="font-medium text-[#0F2240]">{userName}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isPositive
                          ? 'bg-[#E6F4EA] text-[#1A7F3C]'
                          : 'bg-[#FEE8E8] text-[#C0392B]'
                      }`}
                    >
                      {isPositive ? 'Deposit' : 'Withdrawal'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-sm font-bold ${
                        isPositive ? 'text-[#1A7F3C]' : 'text-[#C0392B]'
                      }`}
                    >
                      {isPositive ? '+' : '-'}
                      {formatCurrency(Math.abs(Number(transaction.amount ?? 0)))}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#6B82A8]">
                    {formatTransactionDate(transaction.createdAt)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function isPositiveTransactionType(type: string): boolean {
  const normalizedType = String(type || '').toUpperCase();
  return (
    normalizedType === 'DEPOSIT' ||
    normalizedType === 'REFUND' ||
    normalizedType === 'REFERRAL_BONUS'
  );
}

function getUserName(transaction: Transaction & { user: ApiWalletResponse['user'] }): string {
  const user = transaction.user as ApiWalletResponse['user'] & {
    name?: string;
    full_name?: string;
  };
  return user.fullName || user.name || user.full_name || user.email || 'Unknown User';
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function getAvatarColor(value: string): string {
  const palette = [
    '#1E5FA8',
    '#3A75BA',
    '#5C8FCC',
    '#2C4A74',
    '#4D6A91',
    '#5D7DA8',
  ];
  const hash = value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatTransactionDate(value: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, 'MMM dd, yyyy HH:mm');
}
