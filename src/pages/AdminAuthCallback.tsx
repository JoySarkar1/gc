import { useEffect, startTransition } from "react"; // Import startTransition
import { useNavigate } from "react-router-dom";
import { useSupabase } from "@/components/SessionContextProvider";
import LoadingSpinner from "@/components/LoadingSpinner";
import { toast } from "sonner";

export default function AdminAuthCallback() {
  const { session, loadingSession, userProfile, refreshUserProfile } = useSupabase();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAdminAuthCallback = async () => {
      if (loadingSession) {
        return;
      }

      if (session) {
        if (!userProfile) {
          await refreshUserProfile();
        }
        toast.success("Admin email verified successfully! Redirecting to dashboard.");
        startTransition(() => { // Wrap navigation in startTransition
          navigate("/admin/dashboard", { replace: true });
        });
      } else {
        toast.error("Admin email verification failed or session not found. Please try logging in.");
        startTransition(() => { // Wrap navigation in startTransition
          navigate("/admin", { replace: true });
        });
      }
    };

    handleAdminAuthCallback();
  }, [session, loadingSession, userProfile, refreshUserProfile, navigate]);

  return <LoadingSpinner />;
}