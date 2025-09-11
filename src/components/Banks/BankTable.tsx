import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  MoreHorizontal,
  Edit,
  Trash,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import BankModal from '../modal/BankModal';
import { Bank, CreateBank } from '@/types';
import { useDeleteBank, useUpdateBank } from '@/hooks/useApi';

interface BankTableProps {
  banks: Bank[];
}

export default function BankTable({ banks }: BankTableProps) {
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { mutateAsync: EditBank } = useUpdateBank();
  const { mutateAsync: DeleteBank } = useDeleteBank();

  const handleEdit = (data: CreateBank, id?: string) => {
    if (id) {
      EditBank({ data, id });
    }
  };

  const handleDelete = (bank: Bank) => {
    DeleteBank(bank.id);
  };

  return (
    <div className="rounded-md border bg-white shadow-sm p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Account Name</TableHead>
            <TableHead>Account No</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {banks.length > 0 ? (
            banks.map((bank) => (
              <TableRow key={bank.id} className="hover:bg-gray-50">
                <TableCell>{bank.name}</TableCell>
                <TableCell>{bank.accountName}</TableCell>
                <TableCell>{bank.accountNo}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      bank.status === 'ACTIVE' ? 'default' : 'destructive'
                    }
                  >
                    {bank.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {new Date(bank.createdAt ?? '').toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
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
                        <Edit className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(bank)}>
                        <Trash className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
              <TableCell className="pl-5">--</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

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
