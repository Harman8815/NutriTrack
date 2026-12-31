import { createMetricApi, deleteMetricApi, listMetricsApi, updateMetricApi } from "@/lib/api";

export async function listActivity(params: { date: string; page?: number; pageSize?: number }) {
  return listMetricsApi({
    type: "activity",
    date: params.date,
    page: params.page ? String(params.page) : undefined,
    page_size: params.pageSize ? String(params.pageSize) : undefined,
  });
}

export async function addActivity(minutes: number, date: string) {
  return createMetricApi({ type: "activity", value: minutes, unit: "min", date });
}

export async function updateActivity(id: string, value: number, date: string) {
  return updateMetricApi(id, { value, date });
}

export async function deleteActivity(id: string) {
  return deleteMetricApi(id);
}
