export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface HealthMetric {
  id: string;
  type: "weight" | "calories" | "water" | "activity";
  value: number;
  unit: string;
  date: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  duration: number;
  calories: number;
  date: string;
}

export interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
  completed: boolean;
}

export interface StatCardData {
  title: string;
  value: string;
  unit: string;
  note: string;
}

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface Food {
  id: string;
  name: string;
  fullname: string;
  servingSize: number;
  servingUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: string;
  cuisine?: string;
  dietaryType?: string;
  source?: string;
  isFavorite?: boolean;
  icon: string;
  description?: string;
}

export interface MealEntry {
  id: string;
  foodId: string;
  foodName: string;
  quantity: number;
  servingSize: number;
  servingUnit: string;
  mealType: MealType;
  date: string;
  time: string;
  calories: number;
  price?: number;
  priceTag?: string;
}

export const PRICE_TAGS = ["Budget", "Standard", "Premium"];

export interface MealLog {
  date: string;
  meals: Record<MealType, MealEntry[]>;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  height: number; // cm
  weight: number; // kg
  age: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  dateOfBirth?: string;
  location?: string;
  bio?: string;
  targetWeight?: number;
  dietaryPreferences?: string[];
  allergies?: string[];
  avatar_url?: string;
}

export interface NutritionGoals {
  id: string;
  userId: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
