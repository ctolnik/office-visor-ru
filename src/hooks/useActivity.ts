import { useQuery } from '@tanstack/react-query';
import { activityService } from '@/services/activityService';

export function useActivitySummary(computerName: string, date?: string) {
  return useQuery({
    queryKey: ['activity-summary', computerName, date],
    queryFn: () => activityService.getDailyActivitySummary(computerName, date),
    enabled: !!computerName,
  });
}
