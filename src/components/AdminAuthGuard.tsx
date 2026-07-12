import React, { useEffect, startTransition } from 'react'; // Import startTransition
import { useSupabase } from '@/components/SessionContextProvider';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from './LoadingSpinner';
import { toast } from 'sonner';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({ children }) => {
  const { session, loadingSession, userProfile, userRole, userAccountStatus, supabase } = useSupabase(); // Changed userStatus to userAccountStatus
  const navigate = useNavigate();

  useEffect(() => {
    if (loadingSession) return;

    if (!session) {
      toast.info('Please log in to access the admin dashboard.');
      startTransition(() => { // Wrap navigation in startTransition
        navigate('/admin', { replace: true });
      });
      return;
    }

    if (!userProfile) {
      return;
    }

    if (userRole !== 'admin') {
      toast.error('Access Denied', { description: 'You do not have administrator privileges.' });
      supabase.auth.signOut();
      startTransition(() => { // Wrap navigation in startTransition
        navigate('/', { replace: true });
      });
      return;
    }

    if (userAccountStatus === 'banned') { // Changed userStatus to userAccountStatus
      toast.error('Account Banned', { description: 'Your admin account has been banned. Please contact support.' });
      supabase.auth.signOut();
      startTransition(() => { // Wrap navigation in startTransition
        navigate('/admin', { replace: true });
      });
      return;
    }
  }, [session, loadingSession, userProfile, userRole, userAccountStatus, navigate, supabase]); // Changed userStatus to userAccountStatus

  if (loadingSession || !session || !userProfile) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
};

export default AdminAuthGuard;