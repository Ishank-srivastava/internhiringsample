export interface EquipmentType {
  id: number;
  name: string;
}

export interface Equipment {
  id: number;
  name: string;
  typeId: number;
  typeName: string;
  status: "Active" | "Inactive" | "Under Maintenance";
  lastCleanedDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentRequest {
  name: string;
  typeId: number | null;
  status: string;
  lastCleanedDate: string | null;
}

export interface MaintenanceLog {
  id: number;
  equipmentId: number;
  equipmentName: string;
  maintenanceDate: string;
  notes: string;
  performedBy: string;
  createdAt: string;
}

export interface MaintenanceRequest {
  equipmentId: number;
  maintenanceDate: string;
  notes: string;
  performedBy: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}
