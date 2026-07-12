import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Repeat } from 'lucide-react';
import { RepeatCustomerStats } from '@/hooks/useDetailedStats';

interface RepeatCustomerStatsCardProps extends RepeatCustomerStats {}

const RepeatCustomerStatsCard: React.FC<RepeatCustomerStatsCardProps> = ({
  totalCustomers,
  repeatCustomers,
  repeatCustomerPercentage,
  lifetimeValue,
}) => {
  return (
    <Card className="shadow-lg border-2 border-purple-200 hover:shadow-xl transition-shadow duration-300 transform hover:scale-103 bg-gradient-to-br from-purple-50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
        <CardTitle className="text-lg font-semibold text-purple-700 flex items-center gap-2">
          <Repeat className="h-5 w-5" /> Repeat Customer Stats
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-1 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-base text-muted-foreground flex items-center gap-2">
            <Users className="h-4 w-4" /> Total Unique Customers:
          </span>
          <span className="text-lg font-bold text-gray-800">{totalCustomers}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base text-muted-foreground flex items-center gap-2">
            <Repeat className="h-4 w-4 text-primary" /> Repeat Customers:
          </span>
          <span className="text-lg font-bold text-primary">{repeatCustomers}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base text-muted-foreground flex items-center gap-2">
            <Users className="h-4 w-4" /> Repeat Customer %:
          </span>
          <span className="text-lg font-bold text-green-600">{repeatCustomerPercentage}%</span>
        </div>
        <div className="flex items-center justify-between border-t border-purple-100 pt-3 mt-3">
          <span className="text-base text-muted-foreground">Total Lifetime Value:</span>
          <span className="text-lg font-bold text-primary">₹{lifetimeValue.toFixed(2)}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default RepeatCustomerStatsCard;