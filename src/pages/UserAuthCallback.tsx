"use client";

import { useEffect, startTransition } from "react"; // Import startTransition
import { useNavigate } from "react-router-dom";
import { useSupabase } from "@/components/SessionContextProvider";
import LoadingSpinner from "@/components/LoadingSpinner";
import { toast } from "sonner";

export default function UserAuthCallback() {
  const { session, loadingSession, refreshUserProfile } = useSupabase();
  const navigate = useNavigate();

  useEffect(() => {
    const handleUserAuthCallback = async () => {
      if (loadingSession) {
        return;
      }

      if (session) {
        // After successful email verification, refresh profile to get updated status/role
        await refreshUserProfile();
        toast.success("Email verified successfully! Redirecting to your profile.");
        startTransition(() => { // Wrap navigation in startTransition
          navigate("/profile", { replace: true });
        });
      } else {
        toast.error("Email verification failed or session not found. Please try logging in.");
        startTransition(() => { // Wrap navigation in startTransition
          navigate("/login", { replace: true });
        });
      }
    };

    handleUserAuthCallback();
  }, [session, loadingSession, refreshUserProfile, navigate]);

  return <LoadingSpinner />;
}