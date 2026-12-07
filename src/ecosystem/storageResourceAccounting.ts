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

export interface FormulaRuntimeEvidence {
  status: 'live-evaluated-host-observed';
  listener: '127.0.0.1:4001';
  engineSha256: '6502791bba909d7481db3a204f3cbf67b1dc06a4b76a73c797d709408341d63e';
  formulaHash: '2f4604f143e2f7c3bc2fe315f2faa2c7d9b8b188151a0fab9f6cebea3e155f9b';
  adapterHash: '2485f4d55aae6c5b073114bc4c4b1907c0abae14166281beee7d93f76ebf41fc';
  inputHash: '46a6362703cf934a887ece0ad57449ae8c78feb337c43b454bbffc8a97bd4568';
  resultHash: '42449ba71d42d601ecb663942806bffbaf76cab8f7f0d740b5ea6b5d707b0f80';
  receiptSha256: 'B58E2F01668F00CA085B5C6E0F143153AE879E81A667CB67FC6C926BFB5FD50A';
  receiptId: 'leeway-formula-run-20261207191624-06bdb1d7';
  decimalState: number[];
  base64State: string[];
  browserConnected: false;
  canonicalGoldenMatch: false;
  observedAt: string;
}

export interface DockerStorageEvidence {
  daemonProbe: 'unavailable-daemon-stopped';
  dataVhdxLogicalBytes: number;
  dataVhdxLogicalGiB: number;
  dataVhdxAllocatedBytes: number;
  dataVhdxAllocatedGiB: number;
  mainVhdxLogicalBytes: number;
  mainVhdxLogicalGiB: number;
  physicalReclaimableBytes: null;
  deletionStatus: 'not-performed';
  observedAt: string;
}

export interface StorageResourceSnapshot {
  physical: PhysicalStorageMeasurement;
  browser: BrowserStorageMeasurement | null;
  remote: RemoteResourceRecord[];
  localWorktreeBytes: number | null;
  gitLfsAssetCount: number;
  formulaEvaluator: 'AVAILABLE';
  formulaExecution: 'EXECUTED';
  formulaEvidence: FormulaRuntimeEvidence;
  dockerStorage: DockerStorageEvidence;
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
    formulaEvaluator: 'AVAILABLE',
    formulaExecution: 'EXECUTED',
    formulaEvidence: {
      status: 'live-evaluated-host-observed',
      listener: '127.0.0.1:4001',
      engineSha256: '6502791bba909d7481db3a204f3cbf67b1dc06a4b76a73c797d709408341d63e',
      formulaHash: '2f4604f143e2f7c3bc2fe315f2faa2c7d9b8b188151a0fab9f6cebea3e155f9b',
      adapterHash: '2485f4d55aae6c5b073114bc4c4b1907c0abae14166281beee7d93f76ebf41fc',
      inputHash: '46a6362703cf934a887ece0ad57449ae8c78feb337c43b454bbffc8a97bd4568',
      resultHash: '42449ba71d42d601ecb663942806bffbaf76cab8f7f0d740b5ea6b5d707b0f80',
      receiptSha256: 'B58E2F01668F00CA085B5C6E0F143153AE879E81A667CB67FC6C926BFB5FD50A',
      receiptId: 'leeway-formula-run-20261207191624-06bdb1d7',
      decimalState: [69, 0, 63, 59, 68, 67],
      base64State: ['BF', 'A', '/', '7', 'BE', 'BD'],
      browserConnected: false,
      canonicalGoldenMatch: false,
      observedAt: '2026-12-07T19:16:24.316Z',
    },
    dockerStorage: {
      daemonProbe: 'unavailable-daemon-stopped',
      dataVhdxLogicalBytes: 352380256256,
      dataVhdxLogicalGiB: 328.18,
      dataVhdxAllocatedBytes: 352380256256,
      dataVhdxAllocatedGiB: 328.18,
      mainVhdxLogicalBytes: 109051904,
      mainVhdxLogicalGiB: 0.1,
      physicalReclaimableBytes: null,
      deletionStatus: 'not-performed',
      observedAt: '2026-12-07T19:16:24.316Z',
    },
    deviceBridge: 'REGISTRATION_AUTHORITY_UNBOUND',
    measuredAt,
  };
}
