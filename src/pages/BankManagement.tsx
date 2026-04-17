import { useMemo, useState, type ReactNode } from 'react';
import { format } from 'date-fns';
import {
  CheckCircle,
  DollarSign,
  Edit,
  Landmark,
  MoreHorizontal,
  Plus,
  Trash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import BankModal from '../components/modal/BankModal';
import { useBanks, useCreateBank, useDeleteBank, useUpdateBank } from '@/hooks/useApi';
import { Bank, CreateBank } from '@/types';

export function BankManagement() {
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { data: banksData } = useBanks();
  const { mutateAsync: createBank } = useCreateBank();
  const { mutateAsync: updateBank } = useUpdateBank();
  const { mutateAsync: deleteBank } = useDeleteBank();

  const banks: Bank[] = useMemo(
    () =>
      Array.isArray(banksData)
        ? banksData
        : (banksData as any)?.data?.items ??
          (banksData as any)?.items ??
          (banksData as any)?.data ??
          (banksData as any)?.banks ??
          [],
    [banksData]
  );

  const activeAccounts = banks.filter(
    (bank) => String(bank.status || '').toUpperCase() === 'ACTIVE'
  ).length;

  const totalBalance = banks.reduce<number>((sum, bank) => {
    const dynamicBank = bank as Bank & Record<string, unknown>;
    const balanceCandidate =
      dynamicBank.balance ??
      dynamicBank.availableBalance ??
      dynamicBank.currentBalance ??
      dynamicBank.totalBalance;

    const numericBalance = toNumber(balanceCandidate);
    return numericBalance === null ? sum : sum + numericBalance;
  }, 0);

  const hasBalanceData = banks.some((bank) => {
    const dynamicBank = bank as Bank & Record<string, unknown>;
    return (
      toNumber(dynamicBank.balance) !== null ||
      toNumber(dynamicBank.availableBalance) !== null ||
      toNumber(dynamicBank.currentBalance) !== null ||
      toNumber(dynamicBank.totalBalance) !== null
    );
  });

  const handleAddBank = () => {
    setSelectedBank(null);
    setModalOpen(true);
  };

  const handleEditBank = (bank: Bank) => {
    setSelectedBank(bank);
    setModalOpen(true);
  };

  const handleDeleteBank = (bank: Bank) => {
    deleteBank(bank.id);
  };

  const handleBankSubmit = (data: CreateBank, id?: string) => {
    // BankModal calls onSubmit twice in edit mode, once with id and once without.
    // Ignore the id-less callback while editing to avoid duplicate create.
    if (selectedBank && !id) {
      return;
    }

    if (id) {
      updateBank({ data, id });
      return;
    }

    createBank(data);
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-4xl font-bold text-[#0F2240]">Bank Accounts</h1>
          <p className="mt-1 text-[#6B82A8]">
            Manage connected bank accounts for payment processing.
          </p>
        </div>
        <Button
          onClick={handleAddBank}
          className="h-auto self-start rounded-lg bg-[#1E5FA8] px-5 py-2.5 text-white hover:bg-[#184f8c] md:self-auto"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Bank
        </Button>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total Accounts"
          value={String(banks.length)}
          icon={<Landmark className="h-4 w-4 text-[#1E5FA8]" />}
        />
        <StatCard
          label="Active Accounts"
          value={String(activeAccounts)}
          icon={<CheckCircle className="h-4 w-4 text-[#16A34A]" />}
        />
        <StatCard
          label="Total Balance"
          value={hasBalanceData ? `$${totalBalance.toLocaleString()}` : 'N/A'}
          icon={<DollarSign className="h-4 w-4 text-[#1E5FA8]" />}
        />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {banks.length === 0 && (
          <div className="col-span-1 py-20 text-center md:col-span-2 lg:col-span-3">
            <Landmark className="mx-auto mb-4 text-[#D1DCF0]" size={48} />
            <p className="font-semibold text-[#0F2240]">No bank accounts yet</p>
            <p className="mt-1 text-sm text-[#6B82A8]">
              Add your first bank account to get started
            </p>
          </div>
        )}

        {banks.map((bank) => {
          const name = getBankName(bank);
          const accountName = getAccountName(bank);
          const accountNo = getAccountNumber(bank);
          const createdAt = getCreatedDate(bank);
          const status = getBankStatus(bank);
          const statusTone = getStatusTone(status);

          return (
            <article
              key={bank.id}
              className="rounded-[12px] border border-[#D1DCF0] bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-[#E8F0FB] p-3 text-[#1E5FA8]">
                  <Landmark className="h-5 w-5" />
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase ${statusTone}`}
                >
                  {status}
                </span>
              </div>

              <div className="mt-4">
                <h3 className="text-lg font-bold text-[#0F2240]">{name}</h3>
                <p className="text-sm text-[#6B82A8]">{accountName}</p>
              </div>

              <div className="my-3 border-t border-[#F0F4FA]" />

              <div className="space-y-1.5">
                <p className="text-sm font-mono text-[#0F2240]">
                  Account No: {maskAccount(accountNo)}
                </p>
                <p className="text-xs text-[#6B82A8]">Created: {createdAt}</p>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleEditBank(bank)}
                  className="rounded-lg border border-[#D1DCF0] px-3 py-1.5 text-sm text-[#0F2240] transition-colors hover:bg-[#F0F4FA]"
                >
                  Edit
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-[#6B82A8]">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleEditBank(bank)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleDeleteBank(bank)}
                      className="text-destructive"
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </article>
          );
        })}
      </section>

      {modalOpen && (
        <BankModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleBankSubmit}
          initialData={selectedBank || undefined}
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[12px] border border-[#D1DCF0] bg-white p-4">
      <div className="rounded-full bg-[#E8F0FB] p-2.5">{icon}</div>
      <div>
        <p className="text-xs uppercase tracking-widest text-[#6B82A8]">{label}</p>
        <p className="text-lg font-semibold text-[#0F2240]">{value}</p>
      </div>
    </div>
  );
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value.replace(/,/g, ''));
    return Number.isNaN(parsed) ? null : parsed;
  }

  return null;
}

function getBankName(bank: Bank): string {
  const dynamicBank = bank as Bank & Record<string, unknown>;
  const candidate =
    (typeof dynamicBank.name === 'string' ? dynamicBank.name : null) ??
    (typeof dynamicBank.bankName === 'string' ? dynamicBank.bankName : null);

  return candidate?.trim() || 'Unknown Bank';
}

function getAccountName(bank: Bank): string {
  const dynamicBank = bank as Bank & Record<string, unknown>;
  const candidate =
    (typeof dynamicBank.accountName === 'string' ? dynamicBank.accountName : null) ??
    (typeof dynamicBank.account_name === 'string'
      ? dynamicBank.account_name
      : null);

  return candidate?.trim() || '';
}

function getAccountNumber(bank: Bank): string {
  const dynamicBank = bank as Bank & Record<string, unknown>;
  const candidate =
    (typeof dynamicBank.accountNo === 'string' ? dynamicBank.accountNo : null) ??
    (typeof dynamicBank.accountNumber === 'string'
      ? dynamicBank.accountNumber
      : null) ??
    (typeof dynamicBank.account_number === 'string'
      ? dynamicBank.account_number
      : null);

  return candidate?.replace(/\s+/g, '') || '';
}

function maskAccount(accountNo: string): string {
  if (!accountNo) {
    return '•••• •••• •••• ••••';
  }

  const last4 = accountNo.slice(-4).padStart(4, '•');
  return `••••  ••••  ••••  ${last4}`;
}

function getCreatedDate(bank: Bank): string {
  const dynamicBank = bank as Bank & Record<string, unknown>;
  const candidate =
    (typeof dynamicBank.createdAt === 'string' ? dynamicBank.createdAt : null) ??
    (typeof dynamicBank.created_at === 'string'
      ? dynamicBank.created_at
      : null);

  if (!candidate) {
    return '—';
  }

  const parsedDate = new Date(candidate);
  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return format(parsedDate, 'MMM dd, yyyy');
}

function getBankStatus(bank: Bank): string {
  const dynamicBank = bank as Bank & Record<string, unknown>;
  const candidate =
    (typeof dynamicBank.status === 'string' ? dynamicBank.status : null) ??
    'INACTIVE';

  return candidate.trim().toUpperCase();
}

function getStatusTone(status: string): string {
  if (status === 'ACTIVE') {
    return 'bg-[#E6F4EA] text-[#1A7F3C]';
  }
  if (status === 'PENDING') {
    return 'bg-[#FEF9E7] text-[#B7770D]';
  }
  return 'bg-[#F0F0F0] text-[#6B82A8]';
}
