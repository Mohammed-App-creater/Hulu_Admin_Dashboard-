import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';

import BankTable from '../components/Banks/BankTable';
import BankModal from '../components/modal/BankModal';
import { useBanks, useCreateBank } from '@/hooks/useApi';
import { Bank, CreateBank } from '@/types';

export function BankManagement() {
  const [banks, setBanks] = useState<Bank[]>([]); // replace with your API call
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);
  const { data: banksData, isSuccess: isBanksSuccess } = useBanks();
  const { mutateAsync: createBank } = useCreateBank();

  useEffect(() => {
    setBanks([]);
  }, [banksData]);

  useEffect(() => {
    if (banksData) {
      setBanks(banksData);
    }
  }, [banksData]);

  const handleAddBank = () => {
    setSelectedBank(null);
    setModalOpen(true);
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete banks:', selectedBanks);
    setSelectedBanks([]);
  };

  const handleCreateBank = (data: CreateBank) => {
    console.log('create bank', data);
    createBank(data);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bank Management</h1>
          <p className="text-muted-foreground">
            Manage company banks and accounts.
          </p>
        </div>
        <Button onClick={handleAddBank}>
          <Plus className="h-4 w-4 mr-2" /> Add Bank
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardDescription>
              {selectedBanks.length > 0
                ? `${selectedBanks.length} bank(s) selected`
                : 'Manage all banks'}
            </CardDescription>
            {selectedBanks.length > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" /> Delete Selected
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <BankTable banks={banks} />
        </CardContent>

        {/* Pagination Placeholder */}
        <CardContent className="pt-0">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink
                  onClick={() => setCurrentPage(1)}
                  isActive={currentPage === 1}
                >
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage(currentPage + 1)}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </CardContent>
      </Card>

      {modalOpen && (
        <BankModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleCreateBank}
          initialData={selectedBank || undefined}
        />
      )}
    </div>
  );
}
