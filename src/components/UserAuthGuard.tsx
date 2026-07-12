"use client";

import React, { useEffect, startTransition } from 'react'; // Import startTransition
import { useSupabase } from '@/components/SessionContextProvider';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from './LoadingSpinner';
import { toast } from 'sonner';

interface UserAuthGuardProps {
  children: React.ReactNode;
}

const UserAuthGuard: React.FC<UserAuthGuardProps> = ({ children }) => {
  const { session, loadingSession, userProfile, userRole, userAccountStatus, supabase } = useSupabase(); // Changed userStatus to userAccountStatus
  const navigate = useNavigate();

  useEffect(() => {
    if (loadingSession) return;

    if (!session) {
      toast.info('Please log in to access your profile.');
      startTransition(() => { // Wrap navigation in startTransition
        navigate('/login', { replace: true });
      });
      return;
    }

    // If session exists but profile is still loading or not found, wait
    if (!userProfile) {
      // This can happen if profile is not yet created or still being fetched
      // The SessionContextProvider should handle fetching the profile.
      // If after loadingSession is false, userProfile is still null, it means no profile exists.
      // For now, we'll let it render children and the profile page can handle the missing profile state.
      // Or, if we want to be strict, we could redirect to signup if no profile.
      // For this requirement, we assume a profile will exist for authenticated users.
      return;
    }

    // If user is an admin, redirect them to their admin dashboard
    if (userRole === 'admin') {
      toast.info('Redirecting to admin dashboard.');
      startTransition(() => { // Wrap navigation in startTransition
        navigate('/admin/dashboard', { replace: true });
      });
      return;
    }

    // If user is banned, allow them to see the profile page but with a warning
    // The UserProfile page itself will handle displaying the "account suspended" message
    // and blocking actions. So, no redirect here for banned users.
    if (userAccountStatus === 'banned') {
      toast.error('Your account has been terminated, please contact customer support.');
      supabase.auth.signOut(); // Ensure session is cleared
      startTransition(() => {
        navigate('/login', { replace: true });
      });
      return;
    }

  }, [session, loadingSession, userProfile, userRole, userAccountStatus, navigate, supabase]); // Changed userStatus to userAccountStatus

  if (loadingSession || !session) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
};

export default UserAuthGuard;