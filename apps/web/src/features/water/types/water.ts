export interface WaterRecord {
  id: string;
  value: number;
  time: string;
  date: string;
}

export interface WeeklyWaterDay {
  day: string;
  ml: number;
  trend?: number;
}

export interface Paginated<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}
