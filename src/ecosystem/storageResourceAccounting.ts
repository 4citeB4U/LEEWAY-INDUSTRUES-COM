/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.STORAGE
TAG: LEEWAY.ECOSYSTEM.STORAGE.RESOURCE_ACCOUNTING
5WH:
WHAT = Account for browser quota, local worktree, Git LFS, and remote Git resources.
WHY = Expose measurable storage evidence without inventing physical or provider capacity.
WHO = LeeWay Sovereign Ecosystem under Creator/Human authority.
WHERE = src/ecosystem/storageResourceAccounting.ts
WHEN = 2026-12-07
HOW = Read platform storage APIs, retain remote resources as separate accounting domains, and fail visibly when host adapters are unavailable.
LICENSE = No license declaration is present in this repository.
*/

export interface PhysicalStorageMeasurement {
  status: 'unavailable-host-adapter';
  source: 'browser-not-exposed';
  capacityBytes: null;
  allocatedBytes: null;
  availableBytes: null;
  pressure: null;
  reason: string;
}

export interface BrowserStorageMeasurement {
  status: 'measured';
  source: 'navigator-storage-estimate';
  usageBytes: number;
  quotaBytes: number;
  allocatedBytes: number;
  availableBytes: number;
  pressure: number;
  measuredAt: string;
}

export interface RemoteResourceRecord {
  repository: string;
  remoteRefStatus: 'verified-public' | 'configured-unverified' | 'empty-unpublished';
  lfsAssetCount: number;
  repositorySizeBytes: number | null;
  availableDiskCapacityBytes: null;
}

export interface StorageResourceSnapshot {
  physical: PhysicalStorageMeasurement;
  browser: BrowserStorageMeasurement | null;
  remote: RemoteResourceRecord[];
  localWorktreeBytes: number | null;
  gitLfsAssetCount: number;
  formulaEvaluator: 'UNEXPOSED';
  formulaExecution: 'NOT_EXECUTED';
  deviceBridge: 'REGISTRATION_AUTHORITY_UNBOUND';
  measuredAt: string;
}

export async function measureBrowserStorage(
  measuredAt = new Date().toISOString(),
): Promise<BrowserStorageMeasurement | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null;
  try {
    const estimate = await navigator.storage.estimate();
    const quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : 0;
    const usageBytes = typeof estimate.usage === 'number' ? estimate.usage : 0;
    const availableBytes = Math.max(0, quotaBytes - usageBytes);
    return {
      status: 'measured',
      source: 'navigator-storage-estimate',
      usageBytes,
      quotaBytes,
      allocatedBytes: usageBytes,
      availableBytes,
      pressure: quotaBytes > 0 ? usageBytes / quotaBytes : 0,
      measuredAt,
    };
  } catch {
    return null;
  }
}

export function createStorageResourceSnapshot(
  browser: BrowserStorageMeasurement | null,
  measuredAt = new Date().toISOString(),
): StorageResourceSnapshot {
  return {
    physical: {
      status: 'unavailable-host-adapter',
      source: 'browser-not-exposed',
      capacityBytes: null,
      allocatedBytes: null,
      availableBytes: null,
      pressure: null,
      reason: 'No authorized host storage adapter is exposed to this browser application.',
    },
    browser,
    remote: [
      {
        repository: '4citeB4U/LEEWAY-INDUSTRUES-COM',
        remoteRefStatus: 'empty-unpublished',
        lfsAssetCount: 0,
        repositorySizeBytes: 0,
        availableDiskCapacityBytes: null,
      },
    ],
    localWorktreeBytes: null,
    gitLfsAssetCount: 0,
    formulaEvaluator: 'UNEXPOSED',
    formulaExecution: 'NOT_EXECUTED',
    deviceBridge: 'REGISTRATION_AUTHORITY_UNBOUND',
    measuredAt,
  };
}
