import {
  Download,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionTable } from '../components/TransactionTable';
import { WalletBalanceAdjustment } from '../components/modal/WalletBalanceAdjustment';
import {
  useCreateWallet,
  useUsers,
  useWallet,
  useWalletAnalytics,
} from '../hooks/useApi';
import { useAdminStore } from '../stores/adminStore';
import type {
  ApiWalletResponse,
  PaginatedResponse,
  TransactionFilters as TransactionFiltersType,
  User,
  WalletStats,
} from '../types';
import { useState } from 'react';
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

  const {
    data,
    isLoading: transactionsLoading,
    error: transactionsError,
  } = useWallet();
  const transactionsData = data as ApiWalletResponse | undefined;

  const { data: analyticsData, isLoading: analyticsLoading } =
    useWalletAnalytics();
  const walletStats = analyticsData as WalletStats;

  const { mutate: createWalletHook } = useCreateWallet();

  const pageSize = 10; // Transactions per page
  const totalPages = transactionsData
    ? Math.ceil(transactionsData.length / pageSize)
    : 1;
  const paginatedTransactions = transactionsData
    ? transactionsData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      )
    : [];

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

  const handleSelectAll = (checked: boolean) => {
    if (checked && paginatedTransactions) {
      setSelectedTransactions(paginatedTransactions.map((t) => t.id));
    } else {
      setSelectedTransactions([]);
    }
  };

  const handleExport = () => {
    console.log('Export transactions');
  };

  const totalTransactions = walletStats
    ? Object.values(walletStats.transactionCounts).reduce(
        (sum, count) => sum + count,
        0
      )
    : 0;

  const totalAmount = walletStats?.totalBalance;
  const averageTransaction =
    totalTransactions > 0 ? totalAmount / totalTransactions : 0;

  // Pagination logic
  const visiblePages = 5;
  let startPage = Math.max(currentPage - Math.floor(visiblePages / 2), 1);
  let endPage = Math.min(startPage + visiblePages - 1, totalPages);
  if (endPage - startPage + 1 < visiblePages) {
    startPage = Math.max(endPage - visiblePages + 1, 1);
  }

  // create a wallet
  const createWallet = () => {
    createWalletHook(selectedUser);

    setDialogOpen(false);
  };

  if (transactionsError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Wallet Overview</h1>
          <p className="text-muted-foreground">
            Monitor wallet balances, transactions, and financial activities.
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-semibold text-destructive">
              Error Loading Wallet Data
            </h3>
            <p className="text-muted-foreground mt-2">
              There was an error loading the wallet data. Please try again
              later.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Wallet Overview</h1>
          <p className="text-muted-foreground">
            Monitor wallet balances, transactions, and financial activities.
          </p>
        </div>
        <div className="flex gap-2">
          {/* <Button variant="link" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button> */}
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            <Settings className="h-4 w-4 mr-2" />
            Add Wallet
          </Button>
          <Button onClick={() => setShowBalanceAdjustment(true)}>
            <Settings className="h-4 w-4 mr-2" />
            Adjust Balance
          </Button>
        </div>
      </div>

      {/* Wallet Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Wallet Balance
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              $
              {analyticsLoading
                ? '---'
                : walletStats?.totalBalance.toLocaleString() || '0'}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all user wallets
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Transaction Volume
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsLoading
                ? '---'
                : `$${(
                    (walletStats.transactionCounts.DEPOSIT +
                      walletStats.transactionCounts.WITHDRAWAL) /
                    1000000
                  ).toFixed(1)}M`}
            </div>
            <p className="text-xs text-muted-foreground">
              Total transaction volume
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Average Transaction
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsLoading ? '---' : `$${averageTransaction.toFixed(2)}`}
            </div>
            <p className="text-xs text-muted-foreground">
              Average per transaction
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <TransactionFilters
        filters={transactionFilters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                Transactions ({transactionsData?.length || 0})
              </CardTitle>
              <CardDescription>
                {selectedTransactions.length > 0
                  ? `${selectedTransactions.length} transaction${
                      selectedTransactions.length === 1 ? '' : 's'
                    } selected`
                  : 'All platform transactions'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <TransactionTable
            transactions={paginatedTransactions}
            isLoading={transactionsLoading}
            selectedTransactions={selectedTransactions}
            onSelectTransaction={handleSelectTransaction}
            onSelectAll={handleSelectAll}
          />
        </CardContent>

        {/* Styled Pagination */}
        {transactionsData && transactionsData.length > 1 && (
          <CardContent className="pt-0">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className={
                      currentPage === 1 ? 'pointer-events-none opacity-50' : ''
                    }
                  />
                </PaginationItem>

                {startPage > 1 && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}

                {Array.from({ length: endPage - startPage + 1 }, (_, i) => {
                  const page = startPage + i;
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                {endPage < totalPages && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    className={
                      currentPage === totalPages
                        ? 'pointer-events-none opacity-50'
                        : ''
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardContent>
        )}
      </Card>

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
