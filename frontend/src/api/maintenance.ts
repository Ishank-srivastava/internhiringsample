import api from "./client";
import type { MaintenanceLog, MaintenanceRequest } from "@/types";

export async function createMaintenanceLog(
  data: MaintenanceRequest
): Promise<MaintenanceLog> {
  const response = await api.post<MaintenanceLog>("/maintenance", data);
  return response.data;
}

export async function getMaintenanceHistory(
  equipmentId: number
): Promise<MaintenanceLog[]> {
  const response = await api.get<MaintenanceLog[]>(
    `/equipment/${equipmentId}/maintenance`
  );
  return response.data;
}
