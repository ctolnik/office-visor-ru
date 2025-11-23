import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { ACTIVITY_STATUS_COLORS } from '@/types';
import type { DailyActivitySummary } from '@/types';

interface ActivityTimelineProps {
  summary: DailyActivitySummary;
}

// Generate hourly data for timeline
function generateHourlyData(summary: DailyActivitySummary) {
  // For now, we'll distribute time evenly across work hours (08:00-24:00)
  // In production, this would come from backend with actual hourly breakdown
  const hours = [];
  const workHours = 16;
  
  const avgActivePerHour = summary.active_seconds / workHours;
  const avgIdlePerHour = summary.idle_seconds / workHours;
  const avgOfflinePerHour = summary.offline_seconds / workHours;

  for (let hour = 8; hour < 24; hour++) {
    hours.push({
      hour: `${hour}:00`,
      active: Math.round(avgActivePerHour / 60), // Convert to minutes
      idle: Math.round(avgIdlePerHour / 60),
      offline: Math.round(avgOfflinePerHour / 60),
    });
  }

  return hours;
}

export function ActivityTimeline({ summary }: ActivityTimelineProps) {
  const data = generateHourlyData(summary);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Временная шкала активности</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis label={{ value: 'Минуты', angle: -90, position: 'insideLeft' }} />
            <Tooltip 
              formatter={(value: number) => `${value} мин`}
              labelFormatter={(label) => `Время: ${label}`}
            />
            <Legend 
              formatter={(value) => {
                const labels: Record<string, string> = {
                  active: 'Активность',
                  idle: 'Простой',
                  offline: 'Отсутствие',
                };
                return labels[value] || value;
              }}
            />
            <Bar dataKey="active" stackId="a" fill={ACTIVITY_STATUS_COLORS.active} name="active" />
            <Bar dataKey="idle" stackId="a" fill={ACTIVITY_STATUS_COLORS.idle} name="idle" />
            <Bar dataKey="offline" stackId="a" fill={ACTIVITY_STATUS_COLORS.offline} name="offline" />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-muted-foreground mt-4">
          * График показывает распределение времени активности в течение рабочего дня (08:00-24:00)
        </p>
      </CardContent>
    </Card>
  );
}
