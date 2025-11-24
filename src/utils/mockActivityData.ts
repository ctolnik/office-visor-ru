import type { DailyActivitySummary, ActivitySegment } from '@/types';

export const mockActivitySummary: DailyActivitySummary = {
  date: "2025-11-23",
  computer_name: "PC001",
  username: "ivanov",
  active_seconds: 16080,   // 4ч 28мин
  idle_seconds: 21840,     // 6ч 4мин
  offline_seconds: 48600,  // 13ч 30мин
  top_programs: [
    {
      process_name: "chrome.exe",
      friendly_name: "Google Chrome",
      duration_sec: 8100,  // 2ч 15мин
      window_titles: [
        "Почта — mail.yandex.ru",
        "Документы — docs.google.com",
        "GitHub — github.com"
      ]
    },
    {
      process_name: "1C.exe",
      friendly_name: "1С Предприятие",
      duration_sec: 5400,  // 1ч 30мин
      window_titles: []
    },
    {
      process_name: "WINWORD.EXE",
      friendly_name: "Microsoft Word",
      duration_sec: 2700,  // 45мин
      window_titles: [
        "Договор_2025.docx",
        "Отчет_ноябрь.docx"
      ]
    }
  ]
};

// Generate mock segments for timeline (30-minute intervals)
export function generateMockSegments(date: string = "2025-11-23"): ActivitySegment[] {
  const segments: ActivitySegment[] = [];
  
  // Work day from 9:00 to 18:00
  const programs = [
    { name: "chrome.exe", title: "Почта — mail.yandex.ru" },
    { name: "chrome.exe", title: "GitHub — github.com" },
    { name: "1C.exe", title: "1С Предприятие 8.3" },
    { name: "WINWORD.EXE", title: "Отчет_ноябрь.docx" },
  ];

  let hour = 9;
  let minute = 0;
  
  while (hour < 18) {
    const timestamp_start = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`;
    
    // Calculate end time (30 minutes later)
    let endHour = hour;
    let endMinute = minute + 30;
    if (endMinute >= 60) {
      endHour += 1;
      endMinute -= 60;
    }
    
    const timestamp_end = `${date}T${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}:00Z`;
    
    // Determine state based on time
    let state: 'active' | 'idle' | 'offline';
    if (hour === 9 && minute === 0) {
      state = 'active';
    } else if (hour === 13 && minute === 0) {
      state = 'idle'; // Lunch break
    } else if (hour === 15 && minute === 30) {
      state = 'idle'; // Coffee break
    } else if (hour >= 9 && hour < 18) {
      state = Math.random() > 0.7 ? 'idle' : 'active';
    } else {
      state = 'offline';
    }
    
    const program = programs[Math.floor(Math.random() * programs.length)];
    
    segments.push({
      timestamp_start,
      timestamp_end,
      duration_sec: 1800, // 30 minutes
      state,
      process_name: program.name,
      window_title: program.title,
      computer_name: "PC001",
      username: "ivanov"
    });
    
    // Move to next 30-minute interval
    minute += 30;
    if (minute >= 60) {
      hour += 1;
      minute = 0;
    }
  }
  
  return segments;
}
