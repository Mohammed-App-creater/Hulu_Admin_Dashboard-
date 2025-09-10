import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import PaymentTable, { Payment } from '../components/Payment/PaymentTable';
import PaymentModal from '../components/modal/PaymentModal';

export function PaymentManagement() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  const handleAddPayment = () => {
    setSelectedPayment(null);
    setModalOpen(true);
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete payments:', selectedPayments);
    setSelectedPayments([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Payment Receipts
          </h1>
          <p className="text-muted-foreground">Manage all payment receipts.</p>
        </div>
        <Button onClick={handleAddPayment}>
          <Plus className="h-4 w-4 mr-2" /> Add Payment
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardDescription>
              {selectedPayments.length > 0
                ? `${selectedPayments.length} payment(s) selected`
                : 'Manage all payments'}
            </CardDescription>
            {selectedPayments.length > 0 && (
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
          <PaymentTable payments={payments} banks={[]} plans={[]} />
        </CardContent>
      </Card>

      {modalOpen && selectedPayment && (
        <PaymentModal
          visible={modalOpen}
          onClose={() => setModalOpen(false)}
          payment={selectedPayment}
          bankName="Bank Name"
          planName="Plan Name"
        />
      )}
    </div>
  );
}
