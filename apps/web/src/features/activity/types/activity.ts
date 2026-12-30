export interface ActivityRecord {
  id: string;
  date: string;
  minutes: number;
}

export interface WeeklyActivityDay {
  day: string;
  minutes: number;
  trend?: number;
}

export interface Paginated<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}
