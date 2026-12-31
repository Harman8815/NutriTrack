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
  gramEquivalent?: number | null;
  mlEquivalent?: number | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: string;
  brand?: string | null;
  cuisine?: string;
  dietaryType?: string;
  source?: string;
  isFavorite?: boolean;
  icon: string;
  description?: string;
  image?: string;
  bestEnjoyed?: string;
  categorySlug?: string;
  nutrition?: FoodNutritionProfile | null;
  nutritionPer100g?: FoodNutritionValues;
  nutritionPerServing?: FoodNutritionValues;
  supportedUnits?: string[];
}

export interface FoodNutritionValues {
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
  sugar_g: number | null;
  saturated_fat_g: number | null;
  sodium_mg: number | null;
  potassium_mg: number | null;
  cholesterol_mg: number | null;
  calcium_mg: number | null;
  iron_mg: number | null;
  vitamin_a_mcg: number | null;
  vitamin_c_mg: number | null;
  vitamin_d_mcg: number | null;
  vitamin_e_mg: number | null;
  vitamin_k_mcg: number | null;
  thiamin_mg: number | null;
  riboflavin_mg: number | null;
  niacin_mg: number | null;
  vitamin_b6_mg: number | null;
  folate_mcg: number | null;
  vitamin_b12_mcg: number | null;
  magnesium_mg: number | null;
  phosphorus_mg: number | null;
  zinc_mg: number | null;
  selenium_mcg: number | null;
}

export interface FoodNutritionProfile extends FoodNutritionValues {
  serving_quantity: number;
  serving_unit: string;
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
