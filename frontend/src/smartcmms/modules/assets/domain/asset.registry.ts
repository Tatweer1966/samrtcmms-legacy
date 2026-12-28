import type {
  AssetRecord,
  AssetCategory,
  AssetTypeDefinition,
  AssetSpecificationTemplate
} from './asset.types';

import type {
  FacilityRecord,
  LocationRecord
} from './location.types';

export interface AssetRegistrySnapshot {
  assets: AssetRecord[];
  categories: AssetCategory[];
  assetTypes: AssetTypeDefinition[];
  specificationTemplates: AssetSpecificationTemplate[];
  facilities: FacilityRecord[];
  locations: LocationRecord[];
}

export function findAssetById(
  snapshot: AssetRegistrySnapshot,
  assetId: string
): AssetRecord | undefined {
  return snapshot.assets.find(
    (asset) => asset.id === assetId
  );
}

export function findAssetByCode(
  snapshot: AssetRegistrySnapshot,
  code: string
): AssetRecord | undefined {
  return snapshot.assets.find(
    (asset) => asset.code.toLowerCase() === code.toLowerCase()
  );
}

export function findLocationById(
  snapshot: AssetRegistrySnapshot,
  locationId: string
): LocationRecord | undefined {
  return snapshot.locations.find(
    (location) => location.id === locationId
  );
}

export function getAssetRegisteredLocation(
  snapshot: AssetRegistrySnapshot,
  assetId: string
): LocationRecord | undefined {
  const asset = findAssetById(snapshot, assetId);

  if (!asset) {
    return undefined;
  }

  return findLocationById(
    snapshot,
    asset.locationId
  );
}

export function getAssetFacility(
  snapshot: AssetRegistrySnapshot,
  assetId: string
): FacilityRecord | undefined {
  const asset = findAssetById(snapshot, assetId);

  if (!asset) {
    return undefined;
  }

  return snapshot.facilities.find(
    (facility) => facility.id === asset.facilityId
  );
}