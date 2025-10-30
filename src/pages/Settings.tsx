import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ApplicationCategoriesTab } from '@/components/settings/ApplicationCategoriesTab';

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Настройки</h1>
        <p className="text-muted-foreground mt-1">
          Конфигурация системы мониторинга
        </p>
      </div>

      <Tabs defaultValue="categories" className="space-y-6">
        <TabsList>
          <TabsTrigger value="categories">Категории приложений</TabsTrigger>
          <TabsTrigger value="general" disabled>Общие</TabsTrigger>
          <TabsTrigger value="dlp" disabled>DLP правила</TabsTrigger>
          <TabsTrigger value="notifications" disabled>Уведомления</TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <ApplicationCategoriesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
