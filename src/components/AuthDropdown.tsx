"use client";

import React, { startTransition } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserCircle2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useSupabase } from '@/components/SessionContextProvider';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const AuthDropdown: React.FC = () => {
  const { session, userRole, userProfile, supabase } = useSupabase();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (!session) {
      toast.error('Failed to log out', { description: 'No active session found.' });
      startTransition(() => {
        navigate('/login', { replace: true });
      });
      return;
    }

    try {
      await supabase.auth.setSession(session); 
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success('Logged out successfully!');
      startTransition(() => {
        navigate('/', { replace: true });
      });
    } catch (error: any) {
      console.error('Error logging out:', error.message);
      toast.error('Failed to log out', { description: error.message });
    }
  };

  // Base classes for the profile button to ensure consistency
  const buttonClasses = cn(
    "relative flex items-center justify-center p-0 rounded-xl transition-all duration-200",
    "h-9 w-9 sm:h-10 sm:w-10 bg-slate-50 hover:bg-slate-100 border border-slate-100 shadow-sm",
    "active:scale-95"
  );

  if (session) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className={buttonClasses}>
            <UserCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-slate-600" />
            {/* Minor green dot in the button corner */}
            <div className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 bg-green-500 rounded-full border-2 border-white shadow-sm" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl shadow-2xl border-slate-100 mt-2">
          <div className="px-3 py-2 mb-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Logged in as</p>
            <p className="text-sm font-bold text-slate-900 truncate">{userProfile?.full_name || session.user.email}</p>
          </div>
          <DropdownMenuSeparator className="bg-slate-50" />
          {userRole === 'admin' ? (
            <DropdownMenuItem asChild className="rounded-xl font-bold py-2.5 cursor-pointer">
              <Link to="/admin/dashboard">Admin Dashboard</Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild className="rounded-xl font-bold py-2.5 cursor-pointer">
              <Link to="/profile">My Profile</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator className="bg-slate-50" />
          <DropdownMenuItem onClick={handleLogout} className="rounded-xl font-bold py-2.5 text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer">
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button asChild variant="ghost" className={buttonClasses}>
      <Link to="/login">
        <UserCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-slate-600" />
        <span className="sr-only">Login</span>
      </Link>
    </Button>
  );
};

export default AuthDropdown;