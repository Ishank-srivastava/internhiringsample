import api from "./client";
import type {
  Equipment,
  EquipmentRequest,
  EquipmentType,
  Page,
} from "@/types";

export async function getEquipment(params: {
  page?: number;
  size?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortDir?: string;
}): Promise<Page<Equipment>> {
  const response = await api.get<Page<Equipment>>("/equipment", { params });
  return response.data;
}

export async function getEquipmentById(id: number): Promise<Equipment> {
  const response = await api.get<Equipment>(`/equipment/${id}`);
  return response.data;
}

export async function createEquipment(
  data: EquipmentRequest
): Promise<Equipment> {
  const response = await api.post<Equipment>("/equipment", data);
  return response.data;
}

export async function updateEquipment(
  id: number,
  data: EquipmentRequest
): Promise<Equipment> {
  const response = await api.put<Equipment>(`/equipment/${id}`, data);
  return response.data;
}

export async function deleteEquipment(id: number): Promise<void> {
  await api.delete(`/equipment/${id}`);
}

export async function getEquipmentTypes(): Promise<EquipmentType[]> {
  const response = await api.get<EquipmentType[]>("/equipment-types");
  return response.data;
}
