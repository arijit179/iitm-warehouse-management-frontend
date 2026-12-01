export type Role = "admin" | "auditor" | "technician";

export type User = {
  id: number;
  username: string;
  role: Role;
  is_active: boolean;
  date_joined: string;
};

export type Pallet = {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  status: string;
  location_code: string | null;
  loaded_at: string;
  unloaded_at: string | null;
};

export type LocationCell = {
  code: string;
  column: string;
  row: number;
  kind: "transfer" | "storage";
  occupied: boolean;
  pallet: Pallet | null;
};

export type WarehouseMap = {
  locations: LocationCell[];
  counts: { occupied: number; free: number; storage_total: number };
  message?: string;
};

export type ShuttleStatus = {
  identifier: string;
  status: string;
  battery_percentage: number;
};

export type OccupancyPoint = {
  date: string;
  occupied: number | null;
  free: number | null;
  is_synthetic: boolean;
};

export type DashboardData = {
  current: { occupied: number; free: number; storage_total: number };
  history: OccupancyPoint[];
  history_definition: string;
  pallets: Pallet[];
};
