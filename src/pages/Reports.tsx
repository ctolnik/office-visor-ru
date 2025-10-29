import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Отчеты</h1>
        <p className="text-muted-foreground mt-1">
          Детальные отчеты по активности сотрудников
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <FileText className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Раздел в разработке</h3>
          <p className="text-muted-foreground text-center max-w-md">
            Здесь будут отображаться детальные отчеты по активности сотрудников, 
            включая временные шкалы, скриншоты, клавиатурные события, USB устройства и файловые операции.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
