import { Food } from "@/types/index";
import { getFoodApi } from "@/lib/api";
import { notFound } from "next/navigation";
import FoodDetailClient from "./FoodDetailClient";

interface FoodDetailPageProps {
  params: Promise<{ fullname: string }>;
}

export default async function FoodDetailPage({ params }: FoodDetailPageProps) {
  const { fullname } = await params;

  let food: Food;
  try {
    food = await getFoodApi(fullname);
  } catch {
    notFound();
  }

  return <FoodDetailClient initialFood={food} />;
}
