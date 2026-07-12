"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { XCircle } from 'lucide-react';
import { RejectionReasonBreakdown } from '@/hooks/useDetailedStats';
import { Progress } from '@/components/ui/progress';

interface RejectionReasonBreakdownCardProps {
  breakdown: RejectionReasonBreakdown[];
}

const RejectionReasonBreakdownCard: React.FC<RejectionReasonBreakdownCardProps> = ({ breakdown }) => {
  const totalRejected = breakdown.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="shadow-lg border-2 border-red-200 hover:shadow-xl transition-shadow duration-300 transform hover:scale-103 bg-gradient-to-br from-red-50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
        <CardTitle className="text-lg font-semibold text-red-700 flex items-center gap-2">
          <XCircle className="h-5 w-5" /> Rejection Reason Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-1 space-y-4 max-h-[300px] overflow-y-auto">
        {breakdown.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">No rejection data available.</p>
        ) : (
          breakdown.map((item, index) => (
            <div key={item.reason} className="border-b last:border-b-0 pb-3 mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-gray-800">{item.reason}</span>
                <span className="text-sm text-muted-foreground">{item.count} ({item.percentage.toFixed(1)}%)</span>
              </div>
              <Progress value={item.percentage} className="h-2 bg-red-100 [&>*]:bg-red-500" />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default RejectionReasonBreakdownCard;