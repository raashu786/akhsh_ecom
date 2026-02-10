export interface LocationMaster {
  id: number;
  name: string;
  level: number;
  parent?: LocationMaster;
  latitude?: number;
  longitude?: number;
}

export interface LocationRequest {
  name: string;
  level: number; // 3 or 4
  parentId: number;
  latitude?: number;
  longitude?: number;
}
