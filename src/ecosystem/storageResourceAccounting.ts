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

export interface ModelInventoryEvidence {
  status: 'metadata-qualified-local-files';
  label: string;
  architecture: 'llama' | 'qwen3';
  bytes: number;
  sha256: string;
  tensors: number;
  neuralExecution: false;
  readOnlyQualification: true;
}

export interface ContinuumSourceClosureEvidence {
  status: 'historical-implementations-found-readiness-blocked-at-current-path';
  currentRuntimeRevision: '884f2647cf4dc331f0d5751b6d19bfdac7930622';
  missingPaths: string[];
  historicalCommits: Record<string, string>;
  historicalBlobs: Record<string, string>;
  exactCompatibility: 'NOT_VERIFIED_DIVERGED_HISTORY';
  ldwmdInferenceProviderStatus: 'present-in-runtime-clone';
  readinessProbe: {
    status: 'FAILED_READINESS_INSPECTION';
    reportSha256: 'dacc865bfb37a88e267be8c529b03ad2226e957345df4fc173df0d5c32857aad';
    firstMissingPath: 'automation-runtime/src/continuum/continuum-federation.mjs';
    formulaGoldenStatus: 'ACTUAL_GOLDEN_SELF_CHECK_ONLY_NOT_INFERENCE_DECISION';
    modelMetadataExecuted: false;
    neuralExecutionExecuted: false;
  };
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
  modelInventory: ModelInventoryEvidence[];
  continuumSourceClosure: ContinuumSourceClosureEvidence;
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
    modelInventory: [
      {
        status: 'metadata-qualified-local-files',
        label: 'SmolLM2-360M-Instruct-Q8_0',
        architecture: 'llama',
        bytes: 386405280,
        sha256: 'c004ac34cce45e03e4452bca472535bc371fcb0d07ae560bba2c57ce4a284b7b',
        tensors: 290,
        neuralExecution: false,
        readOnlyQualification: true,
      },
      {
        status: 'metadata-qualified-local-files',
        label: 'Qwen3-0.6B.Q4_K_M',
        architecture: 'qwen3',
        bytes: 484220000,
        sha256: '7af3fdf842f87b24672f8a7f1dd50404043f0bfb71093ff91c31d2b49df4631d',
        tensors: 311,
        neuralExecution: false,
        readOnlyQualification: true,
      },
      {
        status: 'metadata-qualified-local-files',
        label: 'Qwen3-4B-Q4_K_M',
        architecture: 'qwen3',
        bytes: 2497280256,
        sha256: '7485fe6f11af29433bc51cab58009521f205840f5b4ae3a32fa7f92e8534fdf5',
        tensors: 398,
        neuralExecution: false,
        readOnlyQualification: true,
      },
    ],
    continuumSourceClosure: {
      status: 'historical-implementations-found-readiness-blocked-at-current-path',
      currentRuntimeRevision: '884f2647cf4dc331f0d5751b6d19bfdac7930622',
      missingPaths: [
        'automation-runtime/src/continuum/continuum-federation.mjs',
        'automation-runtime/src/continuum/continuum-registry.mjs',
        'automation-runtime/src/continuum/continuum-provider-registry.mjs',
        'automation-runtime/src/continuum/providers/jsonl-durable-provider.mjs',
      ],
      historicalCommits: {
        'automation-runtime/src/continuum/continuum-federation.mjs': '65fc0316583c08539735d34b95958218da0e5ef1',
        'automation-runtime/src/continuum/continuum-registry.mjs': '758a61b4e9c1fdc2d8574b7888f60ffe7277a32f',
        'automation-runtime/src/continuum/continuum-provider-registry.mjs': 'a10f41933720ecca8275beeef72d659997ecc22f',
        'automation-runtime/src/continuum/providers/jsonl-durable-provider.mjs': '725c17e364235849dd9fcfa73cacb43573c35971',
      },
      historicalBlobs: {
        'automation-runtime/src/continuum/continuum-federation.mjs': '9b8303373bda999862e2b667e149ac507eebad7f',
        'automation-runtime/src/continuum/continuum-registry.mjs': '460e943e3e6cc754d6b50fd0e6577f754a900f26',
        'automation-runtime/src/continuum/continuum-provider-registry.mjs': 'df79d284e27f42f183c6359f0db65248e2b0f4d3',
        'automation-runtime/src/continuum/providers/jsonl-durable-provider.mjs': '96f2abd17052a26476ed7f159a16e8fee12e913f',
      },
      exactCompatibility: 'NOT_VERIFIED_DIVERGED_HISTORY',
      ldwmdInferenceProviderStatus: 'present-in-runtime-clone',
      readinessProbe: {
        status: 'FAILED_READINESS_INSPECTION',
        reportSha256: 'dacc865bfb37a88e267be8c529b03ad2226e957345df4fc173df0d5c32857aad',
        firstMissingPath: 'automation-runtime/src/continuum/continuum-federation.mjs',
        formulaGoldenStatus: 'ACTUAL_GOLDEN_SELF_CHECK_ONLY_NOT_INFERENCE_DECISION',
        modelMetadataExecuted: false,
        neuralExecutionExecuted: false,
      },
    },
    deviceBridge: 'REGISTRATION_AUTHORITY_UNBOUND',
    measuredAt,
  };
}
