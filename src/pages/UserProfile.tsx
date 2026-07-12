"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSupabase } from '@/components/SessionContextProvider';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { 
  User, Mail, Phone, Package, IndianRupee, Clock, 
  CheckCircle2, XCircle, ExternalLink, Calendar, ShieldCheck,
  PlusCircle, ListOrdered, Search, Receipt, Copy, Key, UserCog, Wallet, CreditCard
} from 'lucide-react';
import { useVoucherSubmissions, VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import PaginationControls from '@/components/PaginationControls';
import { calculatePayoutAmount } from '@/utils/submissionUtils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CopyToClipboard from '@/components/CopyToClipboard';

const UserProfile: React.FC = () => {
  const { session, userProfile, loadingSession, userAccountStatus, supabase, refreshUserProfile } = useSupabase();
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [userSubmissions, setUserSubmissions] = useState<VoucherSubmission[]>([]);
  const [totalSubmissionsCount, setTotalSubmissionsCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Dialog States
  const [isProfileEditDialogOpen, setIsProfileEditDialogOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editPhoneNumber, setEditPhoneNumber] = useState('');

  const [isPayoutDialogOpen, setIsPayoutDialogOpen] = useState(false);
  const [isSavingPayout, setIsSavingPayout] = useState(false);
  const [editPayoutMethod, setEditPayoutMethod] = useState<'UPI' | 'Bank Transfer'>('UPI');
  const [editUpiId, setEditUpiId] = useState('');
  const [editBankName, setEditBankName] = useState('');
  const [editAccNo, setEditAccNo] = useState('');
  const [editIfsc, setEditIfsc] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<VoucherSubmission | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  const { fetchSubmissions } = useVoucherSubmissions();

  const fetchUserSubmissions = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoadingSubmissions(true);
    try {
      const filters: any = { userId: session.user.id };
      if (activeTab !== 'all') filters.status = activeTab;
      if (searchQuery) filters.idSearchQuery = searchQuery;

      const fetchedData = await fetchSubmissions(filters, currentPage, itemsPerPage);
      setUserSubmissions(fetchedData);
      
      const { count } = await supabase
        .from('voucher_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', session.user.id);
      setTotalSubmissionsCount(count || 0);
    } catch (err: any) {
      console.error("Error fetching submissions:", err.message);
    } finally {
      setLoadingSubmissions(false);
    }
  }, [session?.user?.id, fetchSubmissions, currentPage, itemsPerPage, supabase, activeTab, searchQuery]);

  useEffect(() => {
    if (session && userProfile) {
      fetchUserSubmissions();
      const profile = userProfile as any;
      setEditPayoutMethod(profile.preferred_payment_method || 'UPI');
      setEditUpiId(profile.preferred_upi_id || '');
      setEditBankName(profile.preferred_bank_name || '');
      setEditAccNo(profile.preferred_bank_account_number || '');
      setEditIfsc(profile.preferred_ifsc_code || '');
      setEditFullName(userProfile.full_name || '');
      setEditPhoneNumber(userProfile.phone_number || '');
    }
  }, [session, userProfile, fetchUserSubmissions]);

  const handleSaveProfile = async () => {
    if (!session?.user?.id) return;
    setIsSavingProfile(true);
    try {
      const { error } = await supabase.from('profiles').update({
        full_name: editFullName.trim(),
        phone_number: editPhoneNumber.trim(),
        updated_at: new Date().toISOString(),
      }).eq('id', session.user.id);
      if (error) throw error;
      toast.success("Profile updated!");
      await refreshUserProfile();
      setIsProfileEditDialogOpen(false);
    } catch (err: any) {
      toast.error("Update failed", { description: err.message });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePayout = async () => {
    if (!session?.user?.id) return;
    setIsSavingPayout(true);
    try {
      const updates = {
        preferred_payment_method: editPayoutMethod,
        preferred_upi_id: editPayoutMethod === 'UPI' ? editUpiId : null,
        preferred_bank_name: editPayoutMethod === 'Bank Transfer' ? editBankName : null,
        preferred_bank_account_number: editPayoutMethod === 'Bank Transfer' ? editAccNo : null,
        preferred_ifsc_code: editPayoutMethod === 'Bank Transfer' ? editIfsc : null,
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('profiles').update(updates).eq('id', session.user.id);
      if (error) throw error;
      toast.success("Payout details updated!");
      await refreshUserProfile();
      setIsPayoutDialogOpen(false);
    } catch (err: any) {
      toast.error("Update failed", { description: err.message });
    } finally {
      setIsSavingPayout(false);
    }
  };

  const stats = useMemo(() => {
    const approved = userSubmissions.filter(s => s.status === 'approved').length;
    const pending = userSubmissions.filter(s => s.status === 'pending').length;
    const rejected = userSubmissions.filter(s => s.status === 'rejected').length;
    const paidAmount = userSubmissions
      .filter(s => s.status === 'approved' && s.payment_status === 'payment_done')
      .reduce((sum, sub) => sum + calculatePayoutAmount(sub), 0);
    return { total: totalSubmissionsCount, approved, pending, rejected, paidAmount };
  }, [userSubmissions, totalSubmissionsCount]);

  if (loadingSession || !session || !userProfile) return <LoadingSpinner />;

  const username = userProfile.full_name || session.user.email?.split('@')[0] || 'User';
  const userInitial = username.charAt(0).toUpperCase();

  return (
    <Layout>
      <Seo 
        title="My Profile | GC BAZAR" 
        description="Manage your GC BAZAR account, track orders, and view payout history."
        noindex={true} 
      />

      <div className="min-h-screen bg-[#f8fafc] pb-12">
        {/* 1️⃣ Hero Section - Mobile Optimized */}
        <section className="bg-white border-b border-slate-100 shadow-sm">
          <div className="container mx-auto px-4 md:px-12 py-8 md:py-12">
            <div className="flex flex-col md:flex-row items-center md:items-center justify-between gap-6 text-center md:text-left">
              <div className="flex flex-col md:flex-row items-center gap-5">
                <div className="h-20 w-20 md:h-24 md:w-24 rounded-full bg-primary flex items-center justify-center text-white text-3xl md:text-4xl font-black shadow-xl shadow-primary/20 border-4 border-white">
                  {userInitial}
                </div>
                <div className="space-y-2">
                  <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900">Hi, {username.split(' ')[0].toUpperCase()} 👋</h1>
                    <Badge className={cn(
                      "border-none px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
                      userAccountStatus === 'active' ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
                    )}>
                      {userAccountStatus === 'active' ? 'Active Account' : 'Suspended'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-slate-500 text-xs font-bold">
                    <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Joined {format(new Date(userProfile.created_at), 'MMM yyyy')}</span>
                    <span className="flex items-center gap-1.5 text-primary"><ShieldCheck className="h-3.5 w-3.5" /> Verified Seller</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                <Button asChild className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-white font-black px-8 h-12 rounded-2xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                  <Link to="/#gift-card-form"><PlusCircle className="h-5 w-5" /> Sell Gift Card</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 md:px-12 mt-6 md:mt-10">
          {/* 2️⃣ Stats Grid - 2 Columns on Mobile */}
          <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-8 md:mb-12">
            {[
              { label: 'Total Orders', value: stats.total, icon: ListOrdered, color: 'bg-blue-50 text-blue-600' },
              { label: 'Approved', value: stats.approved, icon: CheckCircle2, color: 'bg-indigo-50 text-indigo-600' },
              { label: 'Pending', value: stats.pending, icon: Clock, color: 'bg-orange-50 text-orange-600' },
              { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'bg-red-50 text-red-600' },
              { label: 'Total Paid', value: `₹${stats.paidAmount.toLocaleString()}`, icon: IndianRupee, color: 'bg-green-50 text-green-600', span: 'col-span-2 lg:col-span-1' },
            ].map((stat, index) => (
              <Card key={index} className={cn("border-none shadow-sm rounded-2xl overflow-hidden bg-white", stat.span)}>
                <CardContent className="p-4 md:p-6">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl ${stat.color} flex items-center justify-center mb-3 md:mb-4`}>
                    <stat.icon className="h-5 w-5 md:h-6 md:w-6" />
                  </div>
                  <p className="text-xl md:text-2xl font-black text-slate-900 mb-0.5">{stat.value}</p>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
            {/* Left Column: Account & Payout */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="border-none shadow-sm rounded-2xl bg-white">
                <CardHeader className="pb-4 border-b border-slate-50">
                  <CardTitle className="text-base font-black flex items-center gap-2 uppercase tracking-tight">
                    <User className="h-5 w-5 text-primary" /> Account Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><User className="h-4 w-4" /></div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Full Name</p>
                        <p className="text-sm font-bold text-slate-700">{userProfile.full_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><Mail className="h-4 w-4" /></div>
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Email</p>
                          <p className="text-sm font-bold text-slate-700 truncate max-w-[140px] md:max-w-[180px]">{userProfile.email}</p>
                        </div>
                      </div>
                      <Badge className="bg-blue-50 text-blue-600 border-none text-[9px] font-bold">Verified</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><Phone className="h-4 w-4" /></div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">WhatsApp</p>
                        <p className="text-sm font-bold text-slate-700">{userProfile.phone_number}</p>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full border-slate-200 text-primary font-black hover:bg-primary/5 rounded-xl h-11" onClick={() => setIsProfileEditDialogOpen(true)}>
                    Edit Profile
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm rounded-2xl bg-white">
                <CardHeader className="pb-4 border-b border-slate-50">
                  <CardTitle className="text-base font-black flex items-center gap-2 uppercase tracking-tight">
                    <Wallet className="h-5 w-5 text-primary" /> Payout Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[9px] font-black text-primary uppercase tracking-widest">Method</span>
                      <Badge className="bg-primary text-white border-none text-[9px]">{(userProfile as any).preferred_payment_method || 'Not Set'}</Badge>
                    </div>
                    <p className="text-base font-black text-slate-800 truncate">
                      {(userProfile as any).preferred_upi_id || (userProfile as any).preferred_bank_account_number || 'No details saved'}
                    </p>
                  </div>
                  <Button variant="outline" className="w-full border-slate-200 text-slate-600 font-black hover:bg-slate-50 rounded-xl h-11" onClick={() => setIsPayoutDialogOpen(true)}>
                    Update Payout
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Orders - Mobile Card View vs Desktop Table */}
            <div className="lg:col-span-8">
              <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
                <CardHeader className="pb-0">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <CardTitle className="text-xl font-black text-slate-900">My Sell Orders</CardTitle>
                    <div className="relative w-full md:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input 
                        placeholder="Search Order ID..." 
                        className="pl-10 bg-slate-50 border-none rounded-xl focus-visible:ring-primary h-11"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <Tabs value={activeTab} className="w-full" onValueChange={setActiveTab}>
                    <TabsList className="bg-slate-100/50 p-1 rounded-xl w-full flex">
                      <TabsTrigger value="all" className="flex-1 rounded-lg font-bold text-xs data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">All</TabsTrigger>
                      <TabsTrigger value="approved" className="flex-1 rounded-lg font-bold text-xs data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">Approved</TabsTrigger>
                      <TabsTrigger value="pending" className="flex-1 rounded-lg font-bold text-xs data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">Pending</TabsTrigger>
                      <TabsTrigger value="rejected" className="flex-1 rounded-lg font-bold text-xs data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">Rejected</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardHeader>
                
                <CardContent className="pt-6 px-4 md:px-6">
                  {loadingSubmissions ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Loading orders...</p>
                    </div>
                  ) : userSubmissions.length === 0 ? (
                    <div className="text-center py-20">
                      <Package className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No orders found</p>
                    </div>
                  ) : (
                    <>
                      {/* Desktop Table View */}
                      <div className="hidden md:block rounded-2xl border border-slate-100 overflow-hidden">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow className="hover:bg-transparent border-slate-100">
                              <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Order ID</TableHead>
                              <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Brand</TableHead>
                              <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Value</TableHead>
                              <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Payable</TableHead>
                              <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Status</TableHead>
                              <TableHead className="text-right font-black text-[10px] uppercase tracking-widest text-slate-500">Action</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {userSubmissions.map((order, index) => (
                              <TableRow key={order.id} className={`border-slate-50 hover:bg-slate-50/50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                                <TableCell className="font-bold text-slate-900">#{order.id.slice(0, 8)}</TableCell>
                                <TableCell className="font-bold text-slate-600">{order.brand}</TableCell>
                                <TableCell className="font-bold text-slate-700">₹{order.gift_card_value.toLocaleString()}</TableCell>
                                <TableCell className="font-black text-primary">₹{calculatePayoutAmount(order).toLocaleString()}</TableCell>
                                <TableCell>
                                  <Badge className={cn(
                                    "border-none px-2 py-0.5 text-[9px] font-black uppercase tracking-widest",
                                    order.status === 'approved' && order.payment_status === 'payment_done' ? "bg-green-100 text-green-700" :
                                    order.status === 'approved' ? "bg-blue-100 text-blue-700" :
                                    order.status === 'pending' ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                                  )}>
                                    {order.status === 'approved' && order.payment_status === 'payment_done' ? 'Paid' : order.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/5 hover:text-primary" onClick={() => { setSelectedOrder(order); setIsDetailsDialogOpen(true); }}>
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Mobile Card View */}
                      <div className="md:hidden space-y-4">
                        {userSubmissions.map((order) => (
                          <div key={order.id} className="p-4 rounded-2xl border border-slate-100 bg-white shadow-sm active:scale-[0.98] transition-transform" onClick={() => { setSelectedOrder(order); setIsDetailsDialogOpen(true); }}>
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Order ID: #{order.id.slice(0, 8)}</p>
                                <h4 className="text-sm font-black text-slate-900">{order.brand}</h4>
                              </div>
                              <Badge className={cn(
                                "border-none px-2 py-0.5 text-[9px] font-black uppercase tracking-widest",
                                order.status === 'approved' && order.payment_status === 'payment_done' ? "bg-green-100 text-green-700" :
                                order.status === 'approved' ? "bg-blue-100 text-blue-700" :
                                order.status === 'pending' ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                              )}>
                                {order.status === 'approved' && order.payment_status === 'payment_done' ? 'Paid' : order.status}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-end">
                              <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Payable Amount</p>
                                <p className="text-lg font-black text-primary">₹{calculatePayoutAmount(order).toLocaleString()}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{format(new Date(order.created_at), 'dd MMM yyyy')}</p>
                                <Button variant="ghost" size="sm" className="h-8 px-3 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 rounded-lg">
                                  Details
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-8">
                        <PaginationControls
                          totalCount={totalSubmissionsCount}
                          currentPage={currentPage}
                          itemsPerPage={itemsPerPage}
                          onPageChange={setCurrentPage}
                          onItemsPerPageChange={setItemsPerPage}
                        />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Dialogs (Profile, Payout, Details) - Same as before but with rounded-3xl for mobile feel */}
      <Dialog open={isProfileEditDialogOpen} onOpenChange={setIsProfileEditDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-black tracking-tight"><UserCog className="w-6 h-6 text-primary" /> Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Full Name</Label>
              <Input value={editFullName} onChange={(e) => setEditFullName(e.target.value)} className="h-12 rounded-2xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">WhatsApp Number</Label>
              <Input value={editPhoneNumber} onChange={(e) => setEditPhoneNumber(e.target.value)} className="h-12 rounded-2xl" />
            </div>
          </div>
          <DialogFooter><Button onClick={handleSaveProfile} disabled={isSavingProfile} className="w-full rounded-2xl font-black h-12 bg-primary text-white">{isSavingProfile ? 'Saving...' : 'Save Changes'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPayoutDialogOpen} onOpenChange={setIsPayoutDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-black tracking-tight"><CreditCard className="w-6 h-6 text-primary" /> Payout Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Payment Method</Label>
              <Select value={editPayoutMethod} onValueChange={(val: any) => setEditPayoutMethod(val)}>
                <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {editPayoutMethod === 'UPI' ? (
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">UPI ID</Label>
                <Input placeholder="yourname@bank" value={editUpiId} onChange={(e) => setEditUpiId(e.target.value)} className="h-12 rounded-2xl" />
              </div>
            ) : (
              <div className="space-y-4">
                <Input placeholder="Bank Name" value={editBankName} onChange={(e) => setEditBankName(e.target.value)} className="h-12 rounded-2xl" />
                <Input placeholder="Account Number" value={editAccNo} onChange={(e) => setEditAccNo(e.target.value)} className="h-12 rounded-2xl" />
                <Input placeholder="IFSC Code" value={editIfsc} onChange={(e) => setEditIfsc(e.target.value)} className="h-12 rounded-2xl" />
              </div>
            )}
          </div>
          <DialogFooter><Button onClick={handleSavePayout} disabled={isSavingPayout} className="w-full rounded-2xl font-black h-12 bg-primary text-white">{isSavingPayout ? 'Saving...' : 'Save Changes'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-6 bg-slate-900 text-white">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-sm"><Receipt className="h-6 w-6 text-primary" /></div>
              <div>
                <DialogTitle className="text-xl font-black tracking-tight">Order Details</DialogTitle>
                <DialogDescription className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mt-0.5">ID: #{selectedOrder?.id}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selectedOrder && (
            <div className="p-6 space-y-6 bg-white">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-1"><Key className="w-4 h-4 text-slate-400" /><h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Voucher Credentials</h4></div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <Label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1 block">Voucher Code</Label>
                    <div className="flex items-center justify-between"><span className="text-sm font-mono font-black text-slate-900 break-all">{selectedOrder.voucher_code}</span><CopyToClipboard textToCopy={selectedOrder.voucher_code}><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white shadow-sm"><Copy className="h-3.5 w-3.5 text-primary" /></Button></CopyToClipboard></div>
                  </div>
                  {selectedOrder.pin && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <Label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1 block">Voucher PIN</Label>
                      <div className="flex items-center justify-between"><span className="text-sm font-mono font-black text-slate-900">{selectedOrder.pin}</span><CopyToClipboard textToCopy={selectedOrder.pin}><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white shadow-sm"><Copy className="h-3.5 w-3.5 text-primary" /></Button></CopyToClipboard></div>
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-1"><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Brand</p><Badge variant="outline" className="font-black text-xs border-slate-200">{selectedOrder.brand}</Badge></div>
                <div className="space-y-1 text-right"><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Value</p><p className="text-lg font-black text-slate-900">₹{selectedOrder.gift_card_value.toLocaleString()}</p></div>
                <div className="space-y-1 text-right col-span-2"><p className="text-[9px] font-black text-primary uppercase tracking-widest">Payable Amount</p><p className="text-2xl font-black text-primary">₹{calculatePayoutAmount(selectedOrder).toLocaleString()}</p></div>
              </div>
              <Button onClick={() => setIsDetailsDialogOpen(false)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black h-14 rounded-2xl shadow-lg">Close Details</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default UserProfile;