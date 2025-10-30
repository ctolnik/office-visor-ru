import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Screenshot } from '@/types';
import { formatDate } from '@/utils/formatters';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import api from '@/services/api';

interface ScreenshotsGalleryProps {
  screenshots: Screenshot[];
}

export default function ScreenshotsGallery({ screenshots }: ScreenshotsGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [screenshotUrls, setScreenshotUrls] = useState<Map<string, string>>(new Map());

  // Load presigned URLs for screenshots
  useEffect(() => {
    const loadScreenshotUrls = async () => {
      const urlMap = new Map<string, string>();
      for (const screenshot of screenshots) {
        try {
          const response = await api.get<{ url: string }>(`/screenshot/${screenshot.screenshot_id}`);
          urlMap.set(screenshot.screenshot_id, response.data.url);
        } catch (error) {
          console.error('Failed to load screenshot URL:', screenshot.screenshot_id, error);
        }
      }
      setScreenshotUrls(urlMap);
    };
    
    if (screenshots.length > 0) {
      loadScreenshotUrls();
    }
  }, [screenshots]);

  const getScreenshotUrl = (screenshotId: string) => {
    return screenshotUrls.get(screenshotId) || '';
  };

  const openLightbox = (index: number) => setSelectedIndex(index);
  const closeLightbox = () => setSelectedIndex(null);

  const goToPrevious = () => {
    if (selectedIndex !== null && selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  const goToNext = () => {
    if (selectedIndex !== null && selectedIndex < screenshots.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  };

  const currentScreenshot = selectedIndex !== null ? screenshots[selectedIndex] : null;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>
            Скриншоты <span className="text-muted-foreground">({screenshots.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {screenshots.map((screenshot, index) => {
              const imageUrl = getScreenshotUrl(screenshot.screenshot_id);
              return (
                <div
                  key={screenshot.screenshot_id}
                  className="relative aspect-video bg-muted rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                  onClick={() => openLightbox(index)}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={`Screenshot ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      Загрузка...
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-2 truncate">
                    <div>{formatDate(screenshot.timestamp, 'HH:mm:ss')}</div>
                    <div className="text-[10px] opacity-75">{screenshot.window_title}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Lightbox Modal */}
      <Dialog open={selectedIndex !== null} onOpenChange={closeLightbox}>
        <DialogContent className="max-w-6xl h-[90vh] p-0">
          <DialogTitle className="sr-only">
            Скриншот {(selectedIndex ?? 0) + 1} из {screenshots.length}
          </DialogTitle>
          {currentScreenshot && (
            <div className="relative w-full h-full flex flex-col">
              <div className="flex-1 flex items-center justify-center bg-black p-4">
                {getScreenshotUrl(currentScreenshot.screenshot_id) ? (
                  <img
                    src={getScreenshotUrl(currentScreenshot.screenshot_id)}
                    alt="Screenshot"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="text-white">Загрузка...</div>
                )}
              </div>

              <div className="bg-background p-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      Скриншот {(selectedIndex ?? 0) + 1} из {screenshots.length}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(currentScreenshot.timestamp)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={goToPrevious}
                      disabled={selectedIndex === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={goToNext}
                      disabled={selectedIndex === screenshots.length - 1}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
