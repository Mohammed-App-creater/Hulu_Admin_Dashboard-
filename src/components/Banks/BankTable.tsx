import { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Edit, Landmark, MoreHorizontal, Trash } from 'lucide-react';
import BankModal from '../modal/BankModal';
import { Bank, CreateBank } from '@/types';
import { useDeleteBank, useUpdateBank } from '@/hooks/useApi';

interface BankTableProps {
  banks: Bank[];
}

export default function BankTable({ banks }: BankTableProps) {
  const safeBanks = Array.isArray(banks) ? banks : [];
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { mutateAsync: editBank } = useUpdateBank();
  const { mutateAsync: deleteBank } = useDeleteBank();

  const handleEdit = (data: CreateBank, id?: string) => {
    // BankModal triggers a second callback without id in edit mode.
    if (selectedBank && !id) {
      return;
    }
    if (id) {
      editBank({ data, id });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {safeBanks.length === 0 && (
        <div className="col-span-1 py-20 text-center md:col-span-2 lg:col-span-3">
          <Landmark className="mx-auto mb-4 text-[#D1DCF0]" size={48} />
          <p className="font-semibold text-[#0F2240]">No bank accounts yet</p>
          <p className="mt-1 text-sm text-[#6B82A8]">
            Add your first bank account to get started
          </p>
        </div>
      )}

      {safeBanks.map((bank) => {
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
              <h3 className="text-lg font-bold text-[#0F2240]">
                {getBankName(bank)}
              </h3>
              <p className="text-sm text-[#6B82A8]">{getAccountName(bank)}</p>
            </div>

            <div className="my-3 border-t border-[#F0F4FA]" />

            <div className="space-y-1.5">
              <p className="text-sm font-mono text-[#0F2240]">
                Account No: {maskAccount(getAccountNumber(bank))}
              </p>
              <p className="text-xs text-[#6B82A8]">
                Created: {formatDate(bank.createdAt)}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setSelectedBank(bank);
                  setModalOpen(true);
                }}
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
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedBank(bank);
                      setModalOpen(true);
                    }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => deleteBank(bank.id)}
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

      {modalOpen && (
        <BankModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          initialData={selectedBank}
          onSubmit={handleEdit}
        />
      )}
    </div>
  );
}

function formatDate(value?: string) {
  if (!value) return '—';
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return format(parsedDate, 'MMM dd, yyyy');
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
  if (!accountNo) return '•••• •••• •••• ••••';
  const last4 = accountNo.slice(-4).padStart(4, '•');
  return `••••  ••••  ••••  ${last4}`;
}

function getBankStatus(bank: Bank): string {
  const status = String(bank.status || 'INACTIVE').toUpperCase();
  return status;
}

function getStatusTone(status: string): string {
  if (status === 'ACTIVE') return 'bg-[#E6F4EA] text-[#1A7F3C]';
  if (status === 'PENDING') return 'bg-[#FEF9E7] text-[#B7770D]';
  return 'bg-[#F0F0F0] text-[#6B82A8]';
}
