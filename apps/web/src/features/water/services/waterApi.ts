import { createMetricApi, deleteMetricApi, listMetricsApi } from "@/lib/api";
import type { HealthMetricEntry } from "@/lib/api";

export async function listWater(params: { date: string; page?: number; pageSize?: number }) {
  return listMetricsApi({
    type: "water",
    date: params.date,
    page: params.page ? String(params.page) : undefined,
    page_size: params.pageSize ? String(params.pageSize) : undefined,
  });
}

export async function addWater(amountMl: number, date: string) {
  return createMetricApi({ type: "water", value: amountMl, unit: "ml", date });
}

export async function deleteWater(id: string) {
  return deleteMetricApi(id);
}

export type { HealthMetricEntry };
