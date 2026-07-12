"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Search, Users as UsersIcon, Ban, UserCheck, RefreshCw, Eye, History, X, ShieldAlert, IndianRupee, Wallet, ChevronDown, CheckSquare, Square, MoreVertical, Phone, Mail, User as UserIcon } from 'lucide-react';
import { useUniqueUsers, UniqueUser } from '@/hooks/useUniqueUsers';
import { useVoucherSubmissions, VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useSupabase } from '@/components/SessionContextProvider';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from '@/components/ui/scroll-area';
import CopyToClipboard from '@/components/CopyToClipboard';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const GcUsers: React.FC = () => {
  const { uniqueUsers, loading, error, fetchUniqueUsersData } = useUniqueUsers();
  const { fetchUserSubmissionsByPhoneNumber } = useVoucherSubmissions();
  const { supabase, session } = useSupabase();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [viewFilter, setViewFilter] = useState<'all' | 'approved' | 'banned'>('all');
  const [selectedUser, setSelectedUser] = useState<UniqueUser | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [userSubmissions, setUserSubmissions] = useState<VoucherSubmission[]>([]);
  const [loadingUserSubmissions, setLoadingUserSubmissions] = useState(false);
  
  // Bulk Selection State
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isBulkBanDialogOpen, setIsBulkBanDialogOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'ban' | 'unban'>('ban');

  const filteredUsers = useMemo(() => {
    return uniqueUsers.filter(user => {
      const matchesSearch = 
        user.phone_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.userId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = 
        viewFilter === 'all' || 
        (viewFilter === 'approved' && user.hasApprovedSubmissions) ||
        (viewFilter === 'banned' && user.account_status === 'banned');

      return matchesSearch && matchesFilter;
    });
  }, [uniqueUsers, searchQuery, viewFilter]);

  const stats = useMemo(() => ({
    total: uniqueUsers.length,
    banned: uniqueUsers.filter(u => u.account_status === 'banned').length,
    totalVolume: uniqueUsers.reduce((sum, u) => sum + u.total_amount_sold, 0),
    totalPaid: uniqueUsers.reduce((sum, u) => sum + u.total_paid_out_amount, 0),
  }), [uniqueUsers]);

  const handleViewDetails = useCallback(async (user: UniqueUser) => {
    setSelectedUser(user);
    setIsDetailsDialogOpen(true);
    setLoadingUserSubmissions(true);
    try {
      const submissions = await fetchUserSubmissionsByPhoneNumber(user.phone_number);
      setUserSubmissions(submissions);
    } catch (err: any) {
      toast.error("Failed to load history");
    } finally {
      setLoadingUserSubmissions(false);
    }
  }, [fetchUserSubmissionsByPhoneNumber]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const ids = filteredUsers
        .filter(u => !u.id.startsWith('anon-') && u.id !== session?.user?.id)
        .map(u => u.id);
      setSelectedUserIds(ids);
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleSelectUser = (id: string, checked: boolean) => {
    setSelectedUserIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id));
  };

  const handleBulkAction = (type: 'ban' | 'unban') => {
    setBulkActionType(type);
    setIsBulkBanDialogOpen(true);
  };

  const confirmBulkAction = async () => {
    try {
      const newStatus = bulkActionType === 'ban' ? 'banned' : 'active';
      const { error } = await supabase
        .from('profiles')
        .update({ account_status: newStatus })
        .in('id', selectedUserIds);

      if (error) throw error;
      
      toast.success(`Successfully ${bulkActionType === 'ban' ? 'banned' : 'unbanned'} ${selectedUserIds.length} users.`);
      setSelectedUserIds([]);
      fetchUniqueUsersData();
    } catch (err: any) {
      toast.error("Bulk update failed");
    } finally {
      setIsBulkBanDialogOpen(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <AdminAuthGuard>
      <Seo title="User Management | Admin" description="Manage GC Bazar users" noindex={true} />
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
            <div className="flex items-center gap-3 md:gap-4">
              <Link to="/admin/dashboard" className="p-2 bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors">
                <ArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              </Link>
              <h1 className="text-lg md:text-2xl font-black text-slate-900 tracking-tight">User Management</h1>
            </div>
            <Button onClick={fetchUniqueUsersData} variant="outline" size="icon" className="rounded-xl h-9 w-9 md:h-10 md:w-10">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
          {/* Summary Bar - Responsive Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <Card className="border-none shadow-sm rounded-2xl bg-white p-4">
              <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Users</p>
              <p className="text-xl md:text-2xl font-black text-slate-900">{stats.total}</p>
            </Card>
            <Card className="border-none shadow-sm rounded-2xl bg-white p-4">
              <p className="text-[9px] md:text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Banned</p>
              <p className="text-xl md:text-2xl font-black text-red-600">{stats.banned}</p>
            </Card>
            <Card className="border-none shadow-sm rounded-2xl bg-white p-4">
              <p className="text-[9px] md:text-[10px] font-black text-primary uppercase tracking-widest mb-1">Total Volume</p>
              <p className="text-xl md:text-2xl font-black text-primary">₹{stats.totalVolume.toLocaleString()}</p>
            </Card>
            <Card className="border-none shadow-sm rounded-2xl bg-white p-4">
              <p className="text-[9px] md:text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Paid</p>
              <p className="text-xl md:text-2xl font-black text-blue-600">₹{stats.totalPaid.toLocaleString()}</p>
            </Card>
          </div>

          {/* Filters & Actions Bar */}
          <div className="bg-white p-3 md:p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 items-center flex-grow w-full">
              <div className="relative flex-grow w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 md:h-5 md:w-5 text-slate-400" />
                <Input 
                  placeholder="Search Mobile, ID, Name..." 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                  className="pl-9 md:pl-10 h-10 md:h-12 rounded-xl border-slate-100 text-sm" 
                />
              </div>
              <Tabs value={viewFilter} onValueChange={(v: any) => setViewFilter(v)} className="w-full sm:w-auto">
                <TabsList className="bg-slate-100 rounded-xl h-10 md:h-12 p-1 w-full">
                  <TabsTrigger value="all" className="flex-1 rounded-lg font-bold text-[10px] md:text-xs">All</TabsTrigger>
                  <TabsTrigger value="approved" className="flex-1 rounded-lg font-bold text-[10px] md:text-xs">Active</TabsTrigger>
                  <TabsTrigger value="banned" className="flex-1 rounded-lg font-bold text-[10px] md:text-xs text-red-600">Banned</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {selectedUserIds.length > 0 && (
              <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-4 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 pt-3 lg:pt-0">
                <span className="text-[10px] md:text-xs font-black text-primary uppercase tracking-widest">{selectedUserIds.length} Selected</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-xl font-bold h-9 md:h-11 gap-2 text-xs">
                      Bulk Actions <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl">
                    <DropdownMenuItem onClick={() => handleBulkAction('ban')} className="font-bold text-red-600 py-2.5">
                      <Ban className="mr-2 h-4 w-4" /> Ban Selected
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('unban')} className="font-bold text-green-600 py-2.5">
                      <UserCheck className="mr-2 h-4 w-4" /> Unban Selected
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          {/* User List - Desktop Table */}
          <div className="hidden md:block">
            <Card className="shadow-sm border-slate-200 rounded-3xl overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="w-[50px] px-6">
                        <Checkbox 
                          checked={selectedUserIds.length === filteredUsers.filter(u => !u.id.startsWith('anon-') && u.id !== session?.user?.id).length && selectedUserIds.length > 0}
                          onCheckedChange={(c) => handleSelectAll(c === true)}
                        />
                      </TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">User ID</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Name & Contact</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Status</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-right">Total Sold</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-right">Total Paid</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id} className={cn("group hover:bg-slate-50/50 border-b border-slate-50 transition-colors", user.account_status === 'banned' && "bg-red-50/30")}>
                        <TableCell className="px-6">
                          <Checkbox 
                            checked={selectedUserIds.includes(user.id)} 
                            onCheckedChange={(c) => handleSelectUser(user.id, c === true)}
                            disabled={user.id.startsWith('anon-') || user.id === session?.user?.id}
                          />
                        </TableCell>
                        <TableCell className="px-6 font-black text-xs text-slate-900">{user.userId}</TableCell>
                        <TableCell className="px-6">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-800">{user.full_name}</span>
                            <span className="text-[11px] font-medium text-slate-400">{user.phone_number}</span>
                            {user.email && <span className="text-[10px] text-slate-400 truncate max-w-[150px]">{user.email}</span>}
                          </div>
                        </TableCell>
                        <TableCell className="px-6">
                          <Badge className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest border-none", user.account_status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600')}>{user.account_status}</Badge>
                        </TableCell>
                        <TableCell className="px-6 text-right font-black text-slate-900">₹{user.total_amount_sold.toLocaleString()}</TableCell>
                        <TableCell className="px-6 text-right font-black text-primary">₹{user.total_paid_out_amount.toLocaleString()}</TableCell>
                        <TableCell className="px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(user)} className="h-8 rounded-lg font-bold text-[11px] gap-1.5 border-slate-200 hover:bg-primary hover:text-white transition-all"><Eye className="h-3.5 w-3.5" /> Details</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>

          {/* User List - Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
                <UsersIcon className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No users found</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <Card key={user.id} className={cn("shadow-sm border-slate-200 rounded-2xl overflow-hidden bg-white", user.account_status === 'banned' && "border-red-100 bg-red-50/10")}>
                  <div className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <Checkbox 
                          checked={selectedUserIds.includes(user.id)} 
                          onCheckedChange={(c) => handleSelectUser(user.id, c === true)}
                          disabled={user.id.startsWith('anon-') || user.id === session?.user?.id}
                        />
                        <div className="space-y-0.5">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {user.userId}</p>
                          <h4 className="text-sm font-black text-slate-900">{user.full_name}</h4>
                        </div>
                      </div>
                      <Badge className={cn(
                        "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest border-none",
                        user.account_status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      )}>
                        {user.account_status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Total Sold</p>
                        <p className="text-sm font-black text-slate-900">₹{user.total_amount_sold.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Total Paid</p>
                        <p className="text-sm font-black text-primary">₹{user.total_paid_out_amount.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                          <Phone className="h-3 w-3" /> {user.phone_number}
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleViewDetails(user)} 
                        className="h-8 px-3 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 rounded-lg"
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-[900px] w-[95vw] rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-6 md:p-8 bg-slate-900 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-sm"><UsersIcon className="h-6 w-6 md:h-8 md:w-8 text-primary" /></div>
                <div>
                  <DialogTitle className="text-xl md:text-2xl font-black tracking-tight">{selectedUser?.full_name}</DialogTitle>
                  <DialogDescription className="text-slate-400 font-bold uppercase tracking-widest text-[9px] md:text-[10px] mt-1">ID: {selectedUser?.userId} • {selectedUser?.phone_number}</DialogDescription>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsDetailsDialogOpen(false)} className="text-slate-400 hover:text-white hover:bg-white/10 rounded-full"><X className="h-5 w-5" /></Button>
            </div>
          </DialogHeader>
          <div className="p-6 md:p-8 bg-white">
            <div className="grid grid-cols-3 gap-3 md:gap-4 mb-8">
              <div className="p-3 md:p-4 rounded-2xl bg-slate-50 border border-slate-100"><p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Submissions</p><p className="text-lg md:text-xl font-black text-slate-900">{selectedUser?.submission_count}</p></div>
              <div className="p-3 md:p-4 rounded-2xl bg-slate-50 border border-slate-100"><p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Value</p><p className="text-lg md:text-xl font-black text-slate-900">₹{selectedUser?.total_amount_sold.toLocaleString()}</p></div>
              <div className="p-3 md:p-4 rounded-2xl bg-primary/5 border border-primary/10"><p className="text-[8px] md:text-[9px] font-black text-primary uppercase tracking-widest mb-1">Total Paid</p><p className="text-lg md:text-xl font-black text-primary">₹{selectedUser?.total_paid_out_amount.toLocaleString()}</p></div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2"><History className="h-4 w-4 text-slate-400" /><h4 className="text-xs md:text-sm font-black text-slate-800 uppercase tracking-widest">Submission History</h4></div>
              <div className="rounded-2xl border border-slate-100 overflow-hidden">
                <ScrollArea className="h-[300px] md:h-[400px]">
                  {loadingUserSubmissions ? <div className="py-20 flex flex-col items-center gap-3"><RefreshCw className="h-8 w-8 text-primary animate-spin" /><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading...</p></div> : (
                    <Table>
                      <TableHeader className="bg-slate-50 sticky top-0 z-10">
                        <TableRow>
                          <TableHead className="text-[9px] md:text-[10px] font-black uppercase px-4 md:px-5">ID</TableHead>
                          <TableHead className="text-[9px] md:text-[10px] font-black uppercase px-4 md:px-5">Brand</TableHead>
                          <TableHead className="text-[9px] md:text-[10px] font-black uppercase px-4 md:px-5 text-right">Value</TableHead>
                          <TableHead className="text-[9px] md:text-[10px] font-black uppercase px-4 md:px-5">Status</TableHead>
                          <TableHead className="text-[9px] md:text-[10px] font-black uppercase px-4 md:px-5">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userSubmissions.map((sub) => (
                          <TableRow key={sub.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                            <TableCell className="px-4 md:px-5 text-[10px] md:text-xs font-bold text-slate-900">{sub.id.slice(0, 8)}</TableCell>
                            <TableCell className="px-4 md:px-5 text-[10px] md:text-xs font-medium text-slate-600">{sub.brand}</TableCell>
                            <TableCell className="px-4 md:px-5 text-[10px] md:text-xs font-black text-slate-900 text-right">₹{sub.gift_card_value.toLocaleString()}</TableCell>
                            <TableCell className="px-4 md:px-5"><Badge className={cn("text-[8px] md:text-[9px] font-black uppercase px-2 py-0 border-none", sub.status === 'pending' ? "bg-orange-100 text-orange-600" : sub.status === 'approved' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600")}>{sub.status}</Badge></TableCell>
                            <TableCell className="px-4 md:px-5 text-[9px] md:text-[10px] font-bold text-slate-400">{format(sub.created_at, 'dd/MM/yy')}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </ScrollArea>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isBulkBanDialogOpen} onOpenChange={setIsBulkBanDialogOpen}>
        <AlertDialogContent className="rounded-3xl w-[90vw] max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
              <ShieldAlert className={cn("h-6 w-6", bulkActionType === 'ban' ? "text-red-600" : "text-green-600")} />
              Confirm Bulk {bulkActionType === 'ban' ? 'Ban' : 'Unban'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm md:text-base font-medium text-slate-500">
              Are you sure you want to {bulkActionType === 'ban' ? 'ban' : 'unban'} <span className="font-bold text-slate-900">{selectedUserIds.length} selected users</span>? 
              {bulkActionType === 'ban' && " They will no longer be able to log in or submit vouchers."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="rounded-2xl font-bold h-11 mt-0">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBulkAction} className={cn("rounded-2xl font-bold h-11", bulkActionType === 'ban' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700')}>
              Confirm {bulkActionType === 'ban' ? 'Ban' : 'Unban'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminAuthGuard>
  );
};

export default GcUsers;