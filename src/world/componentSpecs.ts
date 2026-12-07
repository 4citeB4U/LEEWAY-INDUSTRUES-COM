export type ComponentCategory =
  | 'pcb'
  | 'spine'
  | 'central-cpu'
  | 'qfp-front'
  | 'qfp-outer'
  | 'octa-core'
  | 'heatsink'
  | 'capacitor'
  | 'power-tower'
  | 'memory-bank'
  | 'edge-connector'
  | 'trace-gold'
  | 'trace-cyan'
  | 'gpu'
  | 'nvme'
  | 'vrm-choke'
  | 'io-hub'
  | 'monorail';

export interface ComponentSpec {
  id: ComponentCategory;
  name: string;
  subtitle: string;
  layerLabel: string;
  description: string;
}

export const COMPONENT_SPECS: Record<ComponentCategory, ComponentSpec> = {
  pcb: {
    id: 'pcb',
    name: 'Dark Emerald PCB Substrate',
    subtitle: 'Multi-Layer FR-4 Chassis',
    layerLabel: 'Layers 0–1 · Base & Routing',
    description:
      'Saturated dark emerald fiberglass substrate with copper ground pours, dense gold bus grids, and protected dome pads.',
  },
  spine: {
    id: 'spine',
    name: 'Central Cyan Data Spine',
    subtitle: 'High-Bandwidth Interconnect Bus',
    layerLabel: 'Layer 1 · Core Bus',
    description:
      'Symmetry-axis optical trunk linking the unified central CPU socket to rear heatsink banks and front I/O.',
  },
  'central-cpu': {
    id: 'central-cpu',
    name: 'Unified LeeWay Central CPU',
    subtitle: 'Socketed Celestial Core & Gold Frame',
    layerLabel: 'Layer 2–3 · Central Socket',
    description:
      'Single centered processor socket with gold heat-spreader frame, cyan ring illumination, and flat upright Celestial Seal.',
  },
  'qfp-front': {
    id: 'qfp-front',
    name: 'Primary BGA / QFP Compute Array',
    subtitle: 'Symmetric Silicon Processors',
    layerLabel: 'Layer 2 · Micro-Silicon',
    description:
      'High-density square processor packages featuring concentric glowing cyan die cores and gull-wing gold leads.',
  },
  'qfp-outer': {
    id: 'qfp-outer',
    name: 'Lateral I/O Controller IC',
    subtitle: 'Quad-Flat Peripheral Processor',
    layerLabel: 'Layer 2 · Micro-Silicon',
    description:
      'Outer flank silicon packages routing high-speed cyan data lanes and gold power rails to the board perimeter.',
  },
  'octa-core': {
    id: 'octa-core',
    name: 'Octagonal Energy Node',
    subtitle: 'Symmetric Co-Processor Resonator',
    layerLabel: 'Layer 3 · Energy Core',
    description:
      'Beveled octagonal slate-and-gold housing cradling a multi-tiered cyan energy core with direct trace links.',
  },
  heatsink: {
    id: 'heatsink',
    name: 'Finned Thermal Array',
    subtitle: 'Clearance-Aligned Cooling Fins',
    layerLabel: 'Layer 3 · Thermal Dissipation',
    description:
      'Parallel vertical cooling fins positioned in central clearance channels with warm copper underglow and brushed tips.',
  },
  capacitor: {
    id: 'capacitor',
    name: 'Solid-State Aluminum Capacitor',
    subtitle: 'Cylindrical Power Filtering',
    layerLabel: 'Layer 3 · Power Regulation',
    description:
      'Turned cylindrical electrolytic cans with brushed metallic walls and luminous ice-cyan top rings.',
  },
  'power-tower': {
    id: 'power-tower',
    name: 'Triple-Prong Power Tower',
    subtitle: 'Rear High-Current Terminal',
    layerLabel: 'Layer 3 · Power Delivery',
    description:
      'Three vertical metallic bus pillars anchored on an octagonal cyan induction pad at the rear chamfer corners.',
  },
  'memory-bank': {
    id: 'memory-bank',
    name: 'DIMM Memory & Register Tower',
    subtitle: 'Dual-Inline Memory Array',
    layerLabel: 'Layer 2 · Micro-Silicon',
    description:
      'Vertical DIMM towers and SMD resistor arrays along the board channels with gold pin headers.',
  },
  'edge-connector': {
    id: 'edge-connector',
    name: 'Gold Edge Teeth & USB I/O',
    subtitle: '4-Side Peripheral Interface',
    layerLabel: 'Layer 0–2 · Edge I/O',
    description:
      'Gold edge finger connectors wrapping all four board edges alongside shielded metallic USB port housings.',
  },
  'trace-gold': {
    id: 'trace-gold',
    name: 'Amber-Gold Power Bus',
    subtitle: '9×9 Grid & Diagonal Copper Rails',
    layerLabel: 'Layer 1 · Power Routing',
    description:
      'Dense network of horizontal, vertical, and 45° golden power buses spanning the dark emerald substrate.',
  },
  'trace-cyan': {
    id: 'trace-cyan',
    name: 'Cyan Clock & Signal Trace',
    subtitle: 'Low-Latency Differential Pair',
    layerLabel: 'Layer 1 · Signal Routing',
    description:
      'Luminous cyan signal traces branching from the central spine into the CPU socket, domes, and silicon dies.',
  },
  gpu: {
    id: 'gpu',
    name: 'LeeWay GPU Triple-Fan Accelerator',
    subtitle: 'PCIe x16 Parallel Compute & Rendering Authority',
    layerLabel: 'Layer 2–3 · Graphics & Intelligence Engine',
    description:
      'Exclusive LeeWay GPU hardware assembly with brushed-titanium shroud, copper heatpipes, gold PCIe x16 connector, and 8-pin power bridge.',
  },
  nvme: {
    id: 'nvme',
    name: 'NVMe M.2 Sovereign SSD Array',
    subtitle: 'Gen-5 Solid-State Storage Vault',
    layerLabel: 'Layer 2 · High-Speed Storage',
    description:
      'Ridged anodized thermal shields housing high-throughput NAND flash modules synchronized with Content Vault.',
  },
  'vrm-choke': {
    id: 'vrm-choke',
    name: 'VRM Copper Toroids & Ferrite Chokes',
    subtitle: '24-Phase Power Delivery Stage',
    layerLabel: 'Layer 2–3 · Voltage Regulation',
    description:
      'Copper-wound toroidal inductors, MOSFET phases, and quartz crystal oscillators stabilizing core board power.',
  },
  'io-hub': {
    id: 'io-hub',
    name: 'Rear I/O Shield & Optical Backplane',
    subtitle: 'Ethernet, Fiber & Audio Gold Hub',
    layerLabel: 'Layer 2–3 · External Interconnect',
    description:
      'Shielded rear I/O ports featuring RJ45 network jacks, optical fiber transceivers, DisplayPort bays, and audiophile gold capacitors.',
  },
  monorail: {
    id: 'monorail',
    name: 'Inter-World Service Conduit & Highway',
    subtitle: 'Authenticated Ecosystem Bridge',
    layerLabel: 'Layer 3 · Inter-World Transit',
    description:
      'Multi-lane street-map expressways and elevated service conduits linking the CPU hub, LeeWay GPU, and authorized Agent Virtual Tablet application worlds.',
  },
};
