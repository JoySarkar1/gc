import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, UserCheck, UserX, ExternalLink, Flag, UserCircle } from 'lucide-react';
import { LeaderboardCustomer } from '@/hooks/useDetailedStats';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface CustomerLeaderboardCardProps {
  leaderboard: LeaderboardCustomer[];
}

const maskPhoneNumber = (phone: string) => {
  if (phone.length < 10) return phone;
  return `${phone.substring(0, 5)}****${phone.substring(phone.length - 3)}`;
};

const CustomerLeaderboardCard: React.FC<CustomerLeaderboardCardProps> = ({ leaderboard }) => {
  return (
    <Card className="shadow-lg border-2 border-purple-100 hover:shadow-xl transition-all duration-300 bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-xl">
            <Crown className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <CardTitle className="text-xl font-black text-slate-800 tracking-tight">Top Sellers</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">By Payout Volume</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-4">
        {leaderboard.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No customer data to display.</p>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((customer, index) => (
              <div key={customer.userId} className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border border-slate-50 hover:border-purple-200 hover:bg-purple-50/30 transition-all">
                <div className="flex items-center gap-4 mb-3 sm:mb-0">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center border-2 border-white shadow-sm">
                      <UserCircle className="h-7 w-7 text-slate-400" />
                    </div>
                    <span className="absolute -top-1 -left-1 w-6 h-6 rounded-full bg-purple-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <p className="font-black text-slate-900 leading-tight">{customer.full_name}</p>
                    <p className="text-xs font-bold text-slate-400">{maskPhoneNumber(customer.phone_number)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={cn(
                        "text-[8px] font-black uppercase px-1.5 h-4 border-none",
                        customer.riskScore === 'Low' ? "bg-green-100 text-green-600" : 
                        customer.riskScore === 'Medium' ? "bg-orange-100 text-orange-600" : "bg-red-100 text-red-600"
                      )}>
                        {customer.riskScore} Risk
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="text-right">
                    <p className="text-lg font-black text-primary">₹{customer.totalPaidOut.toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      {customer.submissionCount} Subs • {customer.rejectionCount} Rej
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white hover:text-primary" asChild>
                          <Link to={`/admin/dashboard/gc-users?search=${customer.phone_number}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent><p>View Profile</p></TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-white hover:text-red-600">
                          <Flag className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent><p>Flag User</p></TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CustomerLeaderboardCard;