import { useActivateUser, useDeactivateUser } from '@/hooks/useApi';
import { toast } from 'sonner';
export const useUserStatusToggle = () => {
    const activate = useActivateUser();
    const deactivate = useDeactivateUser();
    const handleStatusToggle = async (user) => {
        const newStatus = user.status.toLocaleLowerCase() === 'active' ? 'inactive' : 'active';
        try {
            if (newStatus === 'active') {
                await activate.mutateAsync({ id: user.id });
            }
            else {
                await deactivate.mutateAsync({ id: user.id });
            }
            toast('Status Updated', {
                description: `User status changed to ${newStatus}.`,
            });
        }
        catch (error) {
            console.log('Failed to update user status', error);
            toast('Error', {
                description: 'Failed to update user status. Please try again.',
            });
        }
    };
    return { handleStatusToggle };
};
