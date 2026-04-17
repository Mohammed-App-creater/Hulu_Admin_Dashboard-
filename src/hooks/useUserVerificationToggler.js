import { toast } from 'sonner';
import { useApproveUser, useRejectUser } from './useApi';
export const useUserVerificationToggler = () => {
    // verification
    const { mutateAsync: ApproveUser } = useApproveUser();
    const { mutateAsync: RejectUser } = useRejectUser();
    const handleApprove = async (user) => {
        try {
            await ApproveUser({ id: user.id });
            toast.success('✅ User Approved', {
                description: `${user.fullName || 'This user'} has been successfully approved.`,
            });
        }
        catch (error) {
            console.error('Failed to approve user:', error);
            toast.error('❌ Approval Failed', {
                description: 'Could not approve the user. Please try again later.',
            });
        }
    };
    const handleReject = async (user) => {
        try {
            await RejectUser({ id: user.id });
            toast.success('🚫 User Rejected', {
                description: `${user.fullName || 'This user'} has been rejected.`,
            });
        }
        catch (error) {
            console.error('Failed to reject user:', error);
            toast.error('❌ Rejection Failed', {
                description: 'Could not reject the user. Please try again later.',
            });
        }
    };
    return { handleApprove, handleReject };
};
