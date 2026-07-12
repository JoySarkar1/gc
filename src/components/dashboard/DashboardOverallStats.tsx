"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, IndianRupee, CheckCircle, XCircle, Clock, Wallet, Banknote, DollarSign } from 'lucide-react';
import { OverallSummary } from '@/hooks/useVoucherSubmissions';

interface DashboardOverallStatsProps {
  summary: OverallSummary;
}

const DashboardOverallStats: React.FC<DashboardOverallStatsProps> = React.memo(({ summary }) => {
  const overallProfit = summary.totalValue - summary.overallPaidOutAmount;

  return (
    <Card className="shadow-lg border-2 border-primary/20 hover:shadow-xl transition-shadow duration-300 transform hover:scale-103 bg-gradient-to-br from-primary/5 to-white flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
        <CardTitle className="text-lg font-semibold text-primary">Overall Statistics</CardTitle>
        <Users className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent className="flex-grow p-3 pt-1 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col">
            <span className="text-base text-muted-foreground">Total Submissions</span>
            <span className="text-2xl font-bold text-gray-800">{summary.totalCount}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-base text-muted-foreground">Total Value (Approved)</span>
            <span className="text-2xl font-bold text-gray-800">₹{summary.totalValue.toFixed(2)}</span>
          </div>
          <div className="flex flex-col col-span-full">
            <span className="text-base text-muted-foreground flex items-center">
              <DollarSign className="h-4 w-4 mr-1 text-primary" /> Overall Profit
            </span>
            <span className="text-2xl font-bold text-primary">₹{overallProfit.toFixed(2)}</span>
          </div>
          <div className="flex flex-col col-span-full">
            <span className="text-base text-muted-foreground flex items-center">
              <IndianRupee className="h-4 w-4 mr-1 text-blue-600" /> Overall Paid Out
            </span>
            <span className="text-2xl font-bold text-blue-600">₹{summary.overallPaidOutAmount.toFixed(2)}</span>
          </div>
          <div className="flex flex-col col-span-2">
            <span className="text-base text-muted-foreground">Avg. Value per Submission (Approved)</span>
            <span className="text-xl font-bold text-gray-800">₹{(summary.totalCount > 0 ? summary.totalValue / summary.totalCount : 0).toFixed(2)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-primary/10 pt-3">
          <div>
            <h4 className="text-base font-semibold text-primary mb-2">Status Breakdown</h4>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-base text-gray-700 flex items-center"><CheckCircle className="h-4 w-4 text-green-600 mr-2" /> Approved:</span>
                <span className="text-lg font-bold text-green-600">{summary.overallApprovedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-base text-gray-700 flex items-center"><XCircle className="h-4 w-4 text-red-600 mr-2" /> Rejected:</span>
                <span className="text-lg font-bold text-red-600">{summary.overallRejectedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-base text-gray-700 flex items-center"><Clock className="h-4 w-4 text-yellow-600 mr-2" /> Pending:</span>
                <span className="text-lg font-bold text-yellow-600">{summary.overallPendingCount}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-base font-semibold text-primary mb-2">Payment Method Breakdown</h4>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-base text-gray-700 flex items-center"><Wallet className="h-4 w-4 text-blue-600 mr-2" /> UPI:</span>
                <span className="text-lg font-bold text-blue-600">{summary.overallUpiCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-base text-gray-700 flex items-center"><Banknote className="h-4 w-4 text-purple-600 mr-2" /> Bank Transfer:</span>
                <span className="text-lg font-bold text-purple-600">{summary.overallBankTransferCount}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-2">Cumulative data across all submissions.</p>
      </CardContent>
    </Card>
  );
});

export default DashboardOverallStats;