export type LocationLevel =
  | 'site'
  | 'facility'
  | 'building'
  | 'floor'
  | 'room'
  | 'area'
  | 'position';

export interface FacilityRecord {
  id: string;
  code: string;
  name: string;
  nameAr?: string;
  siteId?: string;
  address?: string;
  active: boolean;
}

export interface LocationRecord {
  id: string;
  code: string;
  name: string;
  nameAr?: string;

  level: LocationLevel;

  facilityId: string;
  parentLocationId?: string;

  description?: string;
  active: boolean;
}

export interface AssetLocationHistory {
  id: string;
  assetId: string;

  fromLocationId?: string;
  toLocationId: string;

  movedAt: string;
  movedBy: string;
  reason: string;
}

export interface WorkExecutionLocation {
  facilityId: string;
  locationId: string;
  differsFromRegisteredLocation: boolean;
}