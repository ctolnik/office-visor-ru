import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Pause, PowerOff } from 'lucide-react';
import { formatDuration } from '@/utils/formatters';
import type { DailyActivitySummary } from '@/types';

interface ActivitySummaryCardsProps {
  summary: DailyActivitySummary;
}

const WORK_DAY_SECONDS = 16 * 3600; // 16 hours (08:00-24:00)

export function ActivitySummaryCards({ summary }: ActivitySummaryCardsProps) {
  const activePercent = ((summary.active_seconds / WORK_DAY_SECONDS) * 100).toFixed(1);
  const idlePercent = ((summary.idle_seconds / WORK_DAY_SECONDS) * 100).toFixed(1);
  const offlinePercent = ((summary.offline_seconds / WORK_DAY_SECONDS) * 100).toFixed(1);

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
            {activePercent}% от рабочего дня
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
            {idlePercent}% от рабочего дня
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
            {offlinePercent}% от рабочего дня
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
