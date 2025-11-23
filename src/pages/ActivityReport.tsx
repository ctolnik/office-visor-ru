import { useState } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useActivitySummary } from '@/hooks/useActivity';
import { useEmployees } from '@/hooks/useEmployees';
import { ActivitySummaryCards } from '@/components/activity/ActivitySummaryCards';
import { ActivityTimeline } from '@/components/activity/ActivityTimeline';
import { TopProgramsTable } from '@/components/activity/TopProgramsTable';
import { ActivityFilters } from '@/components/activity/ActivityFilters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Download } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { exportActivityToPDF, exportActivityToExcel } from '@/utils/exportActivityUtils';

export default function ActivityReport() {
  const [selectedComputerName, setSelectedComputerName] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  const { data: employees } = useEmployees();
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  
  const { data: summary, isLoading, error } = useActivitySummary(
    selectedComputerName, 
    dateStr
  );

  const handleExportPDF = () => {
    if (summary) {
      exportActivityToPDF(summary);
    }
  };

  const handleExportExcel = () => {
    if (summary) {
      exportActivityToExcel(summary);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Отчет активности</h1>
          <p className="text-muted-foreground mt-1">
            Детальная информация о работе сотрудника за день
          </p>
        </div>
        {summary && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportExcel}>
              <Download className="h-4 w-4 mr-2" />
              Excel
            </Button>
            <Button variant="outline" onClick={handleExportPDF}>
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
          </div>
        )}
      </div>

      <ActivityFilters
        employees={employees || []}
        selectedComputerName={selectedComputerName}
        selectedDate={selectedDate}
        onComputerNameChange={setSelectedComputerName}
        onDateChange={setSelectedDate}
      />

      {!selectedComputerName && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground text-center">
              Выберите сотрудника для просмотра отчета
            </p>
          </CardContent>
        </Card>
      )}

      {selectedComputerName && isLoading && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-64" />
          <Skeleton className="h-96" />
        </div>
      )}

      {selectedComputerName && error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Ошибка при загрузке данных: {(error as any).message}
          </AlertDescription>
        </Alert>
      )}

      {selectedComputerName && summary && (
        <div className="space-y-6">
          <ActivitySummaryCards summary={summary} />
          <ActivityTimeline summary={summary} />
          <TopProgramsTable programs={summary.top_programs} activeSeconds={summary.active_seconds} />
        </div>
      )}

      {selectedComputerName && !isLoading && !error && !summary && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground text-center mb-4">
              За выбранную дату активность не зафиксирована
            </p>
            <Button
              variant="outline"
              onClick={() => setSelectedDate(new Date())}
            >
              Выбрать другую дату
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
