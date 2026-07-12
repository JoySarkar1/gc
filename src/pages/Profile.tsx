import React, { useState } from 'react';
import { 
  User, Mail, Phone, MapPin, Calendar, ShieldCheck, 
  PlusCircle, ListOrdered, Search, Filter, ExternalLink,
  CheckCircle2, Clock, XCircle, IndianRupee, ChevronRight,
  LogOut, Settings, CreditCard, Wallet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useSupabase } from '@/components/SessionContextProvider';

const Profile = () => {
  const { session, userRole } = useSupabase();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Mock Data for UI demonstration
  const stats = [
    { label: 'Total Submissions', value: '24', icon: ListOrdered, color: 'bg-blue-50 text-blue-600' },
    { label: 'Approved Orders', value: '18', icon: CheckCircle2, color: 'bg-green-50 text-green-600' },
    { label: 'Pending Orders', value: '3', icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Rejected Orders', value: '3', icon: XCircle, color: 'bg-red-50 text-red-600' },
    { label: 'Total Paid Amount', value: '₹42,500', icon: IndianRupee, color: 'bg-teal-50 text-teal-600' },
  ];

  const orders = [
    { id: 'ORD-9928', brand: 'Amazon Pay', value: '₹5,000', payable: '₹4,850', status: 'Paid', date: '24 Mar 2024' },
    { id: 'ORD-9925', brand: 'Myntra', value: '₹2,000', payable: '₹1,800', status: 'Pending', date: '22 Mar 2024' },
    { id: 'ORD-9921', brand: 'Zomato', value: '₹1,000', payable: '₹920', status: 'Rejected', date: '20 Mar 2024' },
    { id: 'ORD-9918', brand: 'Amazon Pay', value: '₹10,000', payable: '₹9,700', status: 'Paid', date: '18 Mar 2024' },
    { id: 'ORD-9915', brand: 'Flipkart', value: '₹3,000', payable: '₹2,850', status: 'Paid', date: '15 Mar 2024' },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid': return <Badge className="bg-green-100 text-green-700 border-none hover:bg-green-100">Paid</Badge>;
      case 'Pending': return <Badge className="bg-yellow-100 text-yellow-700 border-none hover:bg-yellow-100">Pending</Badge>;
      case 'Rejected': return <Badge className="bg-red-100 text-red-700 border-none hover:bg-red-100">Rejected</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafb] flex flex-col">
      <Header />

      <main className="flex-grow container mx-auto px-4 md:px-12 py-8">
        
        {/* Hero Section */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-white p-8 rounded-[20px] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 rounded-full bg-teal-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-teal-100">
              S
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">Hi, STIVE 👋</h1>
                <Badge className="bg-green-500/10 text-green-600 border-none px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 mr-2 animate-pulse" />
                  Active
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-slate-500 text-sm font-medium">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Joined March 2024
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-teal-600" /> Verified Seller
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 h-12 rounded-xl shadow-lg shadow-teal-100 flex items-center gap-2">
              <PlusCircle className="h-5 w-5" /> Sell Gift Card
            </Button>
            <Button variant="outline" className="border-slate-200 text-slate-700 font-bold px-6 h-12 rounded-xl hover:bg-slate-50">
              View Orders
            </Button>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          {stats.map((stat, index) => (
            <Card key={index} className="border-none shadow-sm hover:shadow-md transition-shadow rounded-xl overflow-hidden">
              <CardContent className="p-6">
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <p className="text-2xl font-black text-slate-900 mb-1">{stat.value}</p>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Account & Payout */}
          <div className="lg:col-span-4 space-y-6">
            {/* Account Details */}
            <Card className="border-none shadow-sm rounded-xl">
              <CardHeader className="pb-4 border-b border-slate-50">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <User className="h-5 w-5 text-teal-600" /> Account Details
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><User className="h-4 w-4" /></div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Username</p>
                      <p className="text-sm font-bold text-slate-700">stive_seller_01</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><Mail className="h-4 w-4" /></div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email Address</p>
                      <p className="text-sm font-bold text-slate-700">stive@example.com</p>
                    </div>
                  </div>
                  <Badge className="bg-blue-50 text-blue-600 border-none text-[10px]">Verified</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><Phone className="h-4 w-4" /></div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone Number</p>
                      <p className="text-sm font-bold text-slate-700">+91 98765 43210</p>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" className="w-full mt-2 text-teal-600 font-bold hover:bg-teal-50 hover:text-teal-700 rounded-xl">
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Payout Information */}
            <Card className="border-none shadow-sm rounded-xl">
              <CardHeader className="pb-4 border-b border-slate-50">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-teal-600" /> Payout Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-teal-700 uppercase tracking-widest">Preferred Method</span>
                    <Badge className="bg-teal-600 text-white border-none">UPI</Badge>
                  </div>
                  <p className="text-lg font-black text-slate-800">stive@okaxis</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Last Payout</p>
                    <p className="text-sm font-bold text-slate-700">₹4,850</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Payout Date</p>
                    <p className="text-sm font-bold text-slate-700">24 Mar 2024</p>
                  </div>
                </div>

                <Button variant="outline" className="w-full border-slate-200 text-slate-600 font-bold hover:bg-slate-50 rounded-xl">
                  Update Payout Details
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Orders Table */}
          <div className="lg:col-span-8">
            <Card className="border-none shadow-sm rounded-xl overflow-hidden">
              <CardHeader className="pb-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <CardTitle className="text-xl font-black text-slate-900">My Sell Orders</CardTitle>
                  <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      placeholder="Search Order ID..." 
                      className="pl-10 bg-slate-50 border-none rounded-xl focus-visible:ring-teal-500"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
                
                <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
                  <TabsList className="bg-slate-100/50 p-1 rounded-xl w-full md:w-auto">
                    <TabsTrigger value="all" className="rounded-lg px-6 font-bold data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm">All</TabsTrigger>
                    <TabsTrigger value="approved" className="rounded-lg px-6 font-bold data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm">Approved</TabsTrigger>
                    <TabsTrigger value="pending" className="rounded-lg px-6 font-bold data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm">Pending</TabsTrigger>
                    <TabsTrigger value="rejected" className="rounded-lg px-6 font-bold data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm">Rejected</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              
              <CardContent className="pt-6">
                <div className="rounded-xl border border-slate-100 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow className="hover:bg-transparent border-slate-100">
                        <TableHead className="font-bold text-slate-600">Order ID</TableHead>
                        <TableHead className="font-bold text-slate-600">Brand</TableHead>
                        <TableHead className="font-bold text-slate-600">Value</TableHead>
                        <TableHead className="font-bold text-slate-600">Payable</TableHead>
                        <TableHead className="font-bold text-slate-600">Status</TableHead>
                        <TableHead className="font-bold text-slate-600">Date</TableHead>
                        <TableHead className="text-right font-bold text-slate-600">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order, index) => (
                        <TableRow key={order.id} className={`border-slate-50 hover:bg-slate-50/50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                          <TableCell className="font-bold text-slate-900">{order.id}</TableCell>
                          <TableCell className="font-medium text-slate-600">{order.brand}</TableCell>
                          <TableCell className="font-bold text-slate-700">{order.value}</TableCell>
                          <TableCell className="font-black text-teal-600">{order.payable}</TableCell>
                          <TableCell>{getStatusBadge(order.status)}</TableCell>
                          <TableCell className="text-slate-500 text-xs font-medium">{order.date}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg hover:bg-teal-50 hover:text-teal-600">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                
                <div className="mt-6 flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Showing 5 of 24 orders</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled className="rounded-lg font-bold text-xs">Previous</Button>
                    <Button variant="outline" size="sm" className="rounded-lg font-bold text-xs hover:bg-teal-50 hover:text-teal-600 border-slate-200">Next</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;