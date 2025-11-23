import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Pause, PowerOff } from 'lucide-react';
import { formatDuration } from '@/utils/formatters';
import type { DailyActivitySummary } from '@/types';

interface ActivitySummaryCardsProps {
  summary: DailyActivitySummary;
}

const STANDARD_WORK_DAY_SECONDS = 9 * 3600; // 9 hours (09:00-18:00)

export function ActivitySummaryCards({ summary }: ActivitySummaryCardsProps) {
  // Calculate total tracked time
  const totalSeconds = summary.active_seconds + summary.idle_seconds + summary.offline_seconds;
  
  // Use actual tracked time if it's more than standard work day (flexible schedule)
  const workDaySeconds = Math.max(totalSeconds, STANDARD_WORK_DAY_SECONDS);
  
  const activePercent = ((summary.active_seconds / workDaySeconds) * 100).toFixed(1);
  const idlePercent = ((summary.idle_seconds / workDaySeconds) * 100).toFixed(1);
  const offlinePercent = ((summary.offline_seconds / workDaySeconds) * 100).toFixed(1);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="border-l-4 border-l-green-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Активность</CardTitle>
          <Activity className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatDuration(summary.active_seconds)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {activePercent}% от учтённого времени
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-orange-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Простой</CardTitle>
          <Pause className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600">
            {formatDuration(summary.idle_seconds)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {idlePercent}% от учтённого времени
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-gray-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Отсутствие</CardTitle>
          <PowerOff className="h-4 w-4 text-gray-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-600">
            {formatDuration(summary.offline_seconds)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {offlinePercent}% от учтённого времени
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
