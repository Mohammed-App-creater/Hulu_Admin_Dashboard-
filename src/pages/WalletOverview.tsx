import { useMemo, useState, type ReactNode } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Settings,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TransactionFilters } from '../components/Transaction/TransactionFilters';
import { TransactionTable } from '../components/Transaction/TransactionTable';
import { WalletBalanceAdjustment } from '../components/modal/WalletBalanceAdjustment';
import {
  useCreateWallet,
  useWalletAnalytics,
  useWallets,
} from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import type {
  ApiWalletResponse,
  TransactionFilters as TransactionFiltersType,
  WalletStats,
  Transaction,
} from '../types';
import UserSelectDialog from '@/components/modal/UserSelectDialog';

export function WalletOverview() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>(
    []
  );
  const [showBalanceAdjustment, setShowBalanceAdjustment] = useState(false);
  const { transactionFilters, setTransactionFilters } = useAdminStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const {
    data: walletsData,
    isLoading: transactionsLoading,
    error: transactionsError,
  } = useWallets();

  const transactions: ApiWalletResponse[] = useMemo(
    () =>
      Array.isArray(walletsData)
        ? walletsData
        : (walletsData as any)?.items ??
          (walletsData as any)?.data ??
          (walletsData as any)?.transactions ??
          [],
    [walletsData]
  );

  const { data: analyticsData, isLoading: analyticsLoading } =
    useWalletAnalytics();
  const walletStats = analyticsData as WalletStats;
  const { mutate: createWalletHook } = useCreateWallet();

  const allTransactions: (Transaction & {
    user: ApiWalletResponse['user'];
  })[] = useMemo(
    () =>
      transactions.flatMap((wallet) => {
        const walletTransactions = Array.isArray(wallet.transactions)
          ? wallet.transactions
          : wallet.transactions
          ? [wallet.transactions as any]
          : [];

        return walletTransactions.map((transaction) => ({
          ...transaction,
          user: wallet.user,
        }));
      }),
    [transactions]
  );

  const totalVolume = useMemo(
    () =>
      allTransactions.reduce(
        (sum, transaction) => sum + Math.abs(Number(transaction.amount ?? 0)),
        0
      ),
    [allTransactions]
  );

  const volumeDisplay =
    totalVolume >= 1_000_000
      ? `$${(totalVolume / 1_000_000).toFixed(1)}M`
      : `$${totalVolume.toLocaleString()}`;

  const averageTransaction = useMemo(
    () => (allTransactions.length > 0 ? totalVolume / allTransactions.length : 0),
    [allTransactions.length, totalVolume]
  );

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(allTransactions.length / pageSize));
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedTransactions = useMemo(
    () =>
      allTransactions.slice(
        (safeCurrentPage - 1) * pageSize,
        safeCurrentPage * pageSize
      ),
    [allTransactions, safeCurrentPage]
  );

  const handleFiltersChange = (filters: TransactionFiltersType) => {
    setTransactionFilters(filters);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setTransactionFilters({});
    setCurrentPage(1);
  };

  const handleSelectTransaction = (transactionId: string) => {
    setSelectedTransactions((prev) =>
      prev.includes(transactionId)
        ? prev.filter((id) => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  // Pagination logic
  const visiblePages = 5;
  let startPage = Math.max(safeCurrentPage - Math.floor(visiblePages / 2), 1);
  const endPage = Math.min(startPage + visiblePages - 1, totalPages);
  if (endPage - startPage + 1 < visiblePages) {
    startPage = Math.max(endPage - visiblePages + 1, 1);
  }

  const startIndex =
    allTransactions.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const endIndex = Math.min(safeCurrentPage * pageSize, allTransactions.length);

  const createWallet = () => {
    createWalletHook(selectedUser);
    setDialogOpen(false);
  };

  if (transactionsError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">Wallet Overview</h1>
          <p className="text-[#6B82A8]">
            Monitor wallet balances, transactions, and financial activities.
          </p>
        </div>
        <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-8 text-center">
          <h3 className="text-lg font-semibold text-[#C0392B]">
            Error Loading Wallet Data
          </h3>
          <p className="mt-2 text-[#6B82A8]">
            There was an error loading the wallet data. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">Wallet Overview</h1>
          <p className="text-[#6B82A8]">
            Monitor wallet balances, transactions, and financial activities.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setDialogOpen(true)}
            className="rounded-lg border border-[#D1DCF0] text-[#0F2240] hover:bg-[#F0F4FA]"
          >
            <Settings className="mr-2 h-4 w-4" />
            Add Wallet
          </Button>
          <Button
            onClick={() => setShowBalanceAdjustment(true)}
            className="rounded-lg bg-[#1E5FA8] text-white hover:bg-[#184f8c]"
          >
            <Settings className="mr-2 h-4 w-4" />
            Adjust Balance
          </Button>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Wallet Balance"
          value={
            analyticsLoading
              ? '---'
              : `$${Number(walletStats?.totalBalance ?? 0).toLocaleString()}`
          }
          subtitle="Across all user wallets"
          icon={<Wallet className="h-4 w-4 text-[#1E5FA8]" />}
        />
        <StatCard
          label="Transaction Volume"
          value={analyticsLoading ? '---' : volumeDisplay}
          subtitle="Total transaction volume"
          icon={<TrendingUp className="h-4 w-4 text-[#1E5FA8]" />}
        />
        <StatCard
          label="Average Transaction"
          value={analyticsLoading ? '---' : `$${averageTransaction.toFixed(2)}`}
          subtitle="Average per transaction"
          icon={<BarChart3 className="h-4 w-4 text-[#1E5FA8]" />}
        />
      </section>

      <TransactionFilters
        filters={transactionFilters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
        variant="compact"
        isExpanded={filtersExpanded}
        onToggleExpand={() => setFiltersExpanded((prev) => !prev)}
      />

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0F2240]">
            Transactions ({allTransactions.length})
          </h2>
          <p className="text-sm text-[#6B82A8]">All platform transactions</p>
        </div>

        <div className="overflow-hidden rounded-[12px] border border-[#D1DCF0] bg-white">
          <TransactionTable
            transactions={paginatedTransactions}
            isLoading={transactionsLoading}
            selectedTransactions={selectedTransactions}
            onSelectTransaction={handleSelectTransaction}
          />

          <div className="flex flex-col gap-3 border-t border-[#D1DCF0] px-6 py-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-[#6B82A8]">
              Showing {startIndex} to {endIndex} of {allTransactions.length}{' '}
              transactions
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={safeCurrentPage === 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: endPage - startPage + 1 }, (_, index) => {
                const page = startPage + index;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={
                      page === safeCurrentPage
                        ? 'h-9 w-9 rounded-lg bg-[#1E5FA8] text-sm text-white'
                        : 'h-9 w-9 rounded-lg text-sm text-[#6B82A8] transition-colors hover:bg-[#F0F4FA]'
                    }
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B82A8] transition-colors hover:bg-[#F0F4FA] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={safeCurrentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <WalletBalanceAdjustment
        open={showBalanceAdjustment}
        onClose={() => setShowBalanceAdjustment(false)}
      />

      <UserSelectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSelect={setSelectedUser}
        currentPage={currentPage}
        onSubmit={() => createWallet()}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  subtitle,
  icon,
}: {
  label: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[12px] border border-[#D1DCF0] bg-white p-5">
      <div className="mb-4 flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6B82A8]">
          {label}
        </p>
        <div className="rounded-full bg-[#E8F0FB] p-2.5">{icon}</div>
      </div>
      <p className="text-3xl font-bold text-[#0F2240]">{value}</p>
      <p className="mt-1 text-xs text-[#6B82A8]">{subtitle}</p>
    </div>
  );
}
