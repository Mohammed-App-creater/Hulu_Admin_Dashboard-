import { Button } from '@/components/ui/button';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  payment: any;
  bankName: string;
  planName: string;
}

export default function PaymentModal({
  visible,
  onClose,
  payment,
  bankName,
  planName,
}: PaymentModalProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 m-2">
        <h2 className="text-xl font-semibold mb-4">Payment Details</h2>
        <div className="space-y-2">
          <div>
            <strong>Bank:</strong> {bankName}
          </div>
          <div>
            <strong>Plan:</strong> {planName}
          </div>
          <div>
            <strong>Amount:</strong> ${payment.amount.toLocaleString()}
          </div>
          <div>
            <strong>Reference:</strong> {payment.referenceNo}
          </div>
          <div>
            <strong>Screenshot:</strong>
            {payment.screenshot ? (
              <img
                src={payment.screenshot}
                alt="Screenshot"
                className="mt-2 rounded w-full object-cover"
              />
            ) : (
              ' N/A'
            )}
          </div>
        </div>
        <div className="flex justify-end mt-6">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
