import { describe, it, expect, beforeEach } from "vitest";

interface Batch {
  owner: string;
  createdAt: bigint;
  finalized: boolean;
}

interface BatchDetails {
  cropType: string;
  farmLocation: string;
  harvestDate: bigint;
  certifications: string[];
}

interface Step {
  actor: string;
  timestamp: bigint;
  action: string;
  location: string;
  additionalData?: Uint8Array;
}

interface MockContract {
  admin: string;
  paused: boolean;
  batchCounter: bigint;
  batches: Map<bigint, Batch>;
  batchDetails: Map<bigint, BatchDetails>;
  supplyChainSteps: Map<string, Step>; // Key as `${batchId}-${stepIndex}`
  stepCounts: Map<bigint, bigint>;
  MAX_STEPS_PER_BATCH: bigint;
  isAdmin(caller: string): boolean;
  setPaused(caller: string, pause: boolean): { value: boolean } | { error: number };
  registerBatch(
    caller: string,
    cropType: string,
    farmLocation: string,
    harvestDate: bigint,
    certifications: string[]
  ): { value: bigint } | { error: number };
  addStep(
    caller: string,
    batchId: bigint,
    action: string,
    location: string,
    additionalData?: Uint8Array
  ): { value: bigint } | { error: number };
  finalizeBatch(caller: string, batchId: bigint): { value: boolean } | { error: number };
  transferBatchOwnership(caller: string, batchId: bigint, newOwner: string): { value: boolean } | { error: number };
  getBatchInfo(batchId: bigint): { value: Batch } | { error: number };
  getBatchDetails(batchId: bigint): { value: BatchDetails } | { error: number };
  getStepCount(batchId: bigint): { value: bigint };
  getSupplyChainStep(batchId: bigint, stepIndex: bigint): { value: Step } | { error: number };
}

const mockContract: MockContract = {
  admin: "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM",
  paused: false,
  batchCounter: 0n,
  batches: new Map(),
  batchDetails: new Map(),
  supplyChainSteps: new Map(),
  stepCounts: new Map(),
  MAX_STEPS_PER_BATCH: 50n,
  isAdmin(caller: string) {
    return caller === this.admin;
  },
  setPaused(caller: string, pause: boolean) {
    if (!this.isAdmin(caller)) return { error: 100 };
    this.paused = pause;
    return { value: pause };
  },
  registerBatch(caller: string, cropType: string, farmLocation: string, harvestDate: bigint, certifications: string[]) {
    if (this.paused) return { error: 104 };
    if (cropType.length === 0 || farmLocation.length === 0) return { error: 108 };
    // Simulate block-height as 100n for testing
    const currentBlock = 100n;
    if (harvestDate < currentBlock) return { error: 107 };
    const batchId = this.batchCounter + 1n;
    this.batchCounter = batchId;
    this.batches.set(batchId, { owner: caller, createdAt: currentBlock, finalized: false });
    this.batchDetails.set(batchId, { cropType, farmLocation, harvestDate, certifications });
    this.stepCounts.set(batchId, 0n);
    return { value: batchId };
  },
  addStep(caller: string, batchId: bigint, action: string, location: string, additionalData?: Uint8Array) {
    if (this.paused) return { error: 104 };
    const batch = this.batches.get(batchId);
    if (!batch) return { error: 101 };
    if (batch.owner !== caller) return { error: 110 };
    if (batch.finalized) return { error: 103 };
    if (action.length === 0) return { error: 105 };
    const stepIndex = (this.stepCounts.get(batchId) || 0n) + 1n;
    if (stepIndex > this.MAX_STEPS_PER_BATCH) return { error: 109 };
    const key = `${batchId}-${stepIndex}`;
    this.supplyChainSteps.set(key, { actor: caller, timestamp: 100n, action, location, additionalData });
    this.stepCounts.set(batchId, stepIndex);
    return { value: stepIndex };
  },
  finalizeBatch(caller: string, batchId: bigint) {
    if (this.paused) return { error: 104 };
    const batch = this.batches.get(batchId);
    if (!batch) return { error: 101 };
    if (batch.owner !== caller) return { error: 110 };
    if (batch.finalized) return { error: 103 };
    batch.finalized = true;
    this.batches.set(batchId, batch);
    return { value: true };
  },
  transferBatchOwnership(caller: string, batchId: bigint, newOwner: string) {
    if (this.paused) return { error: 104 };
    const batch = this.batches.get(batchId);
    if (!batch) return { error: 101 };
    if (batch.owner !== caller) return { error: 110 };
    if (batch.finalized) return { error: 103 };
    batch.owner = newOwner;
    this.batches.set(batchId, batch);
    return { value: true };
  },
  getBatchInfo(batchId: bigint) {
    const batch = this.batches.get(batchId);
    if (!batch) return { error: 101 };
    return { value: batch };
  },
  getBatchDetails(batchId: bigint) {
    const details = this.batchDetails.get(batchId);
    if (!details) return { error: 101 };
    return { value: details };
  },
  getStepCount(batchId: bigint) {
    return { value: this.stepCounts.get(batchId) || 0n };
  },
  getSupplyChainStep(batchId: bigint, stepIndex: bigint) {
    const key = `${batchId}-${stepIndex}`;
    const step = this.supplyChainSteps.get(key);
    if (!step) return { error: 105 };
    return { value: step };
  },
};

describe("EcoVein Crop Provenance Contract", () => {
  beforeEach(() => {
    mockContract.admin = "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM";
    mockContract.paused = false;
    mockContract.batchCounter = 0n;
    mockContract.batches.clear();
    mockContract.batchDetails.clear();
    mockContract.supplyChainSteps.clear();
    mockContract.stepCounts.clear();
  });

  it("should register a new batch", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    const result = mockContract.registerBatch(caller, "Organic Coffee", "Colombia Highlands", 100n, ["Organic", "FairTrade"]);
    expect(result).toEqual({ value: 1n });
    const info = mockContract.getBatchInfo(1n);
    expect(info).toEqual({ value: { owner: caller, createdAt: 100n, finalized: false } });
    const details = mockContract.getBatchDetails(1n);
    expect(details).toEqual({ value: { cropType: "Organic Coffee", farmLocation: "Colombia Highlands", harvestDate: 100n, certifications: ["Organic", "FairTrade"] } });
  });

  it("should prevent registering with invalid data", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    const result = mockContract.registerBatch(caller, "", "Location", 100n, []);
    expect(result).toEqual({ error: 108 });
  });

  it("should add a step to a batch", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    mockContract.registerBatch(caller, "Organic Coffee", "Colombia", 100n, []);
    const result = mockContract.addStep(caller, 1n, "Processing", "Factory A", undefined);
    expect(result).toEqual({ value: 1n });
    const step = mockContract.getSupplyChainStep(1n, 1n);
    expect(step).toEqual({ value: { actor: caller, timestamp: 100n, action: "Processing", location: "Factory A", additionalData: undefined } });
  });

  it("should prevent adding step if not owner", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    mockContract.registerBatch(caller, "Coffee", "Colombia", 100n, []);
    const other = "ST3NBRSFKX28FQ2ZJ1MAKX58HKHSDGNV5N7R21XCP";
    const result = mockContract.addStep(other, 1n, "Processing", "Factory", undefined);
    expect(result).toEqual({ error: 110 });
  });

  it("should finalize a batch", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    mockContract.registerBatch(caller, "Coffee", "Colombia", 100n, []);
    const result = mockContract.finalizeBatch(caller, 1n);
    expect(result).toEqual({ value: true });
    const info = mockContract.getBatchInfo(1n);
    expect((info as { value: Batch }).value.finalized).toBe(true);
  });

  it("should prevent adding step after finalization", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    mockContract.registerBatch(caller, "Coffee", "Colombia", 100n, []);
    mockContract.finalizeBatch(caller, 1n);
    const result = mockContract.addStep(caller, 1n, "Shipping", "Port", undefined);
    expect(result).toEqual({ error: 103 });
  });

  it("should transfer ownership", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    const newOwner = "ST3NBRSFKX28FQ2ZJ1MAKX58HKHSDGNV5N7R21XCP";
    mockContract.registerBatch(caller, "Coffee", "Colombia", 100n, []);
    const result = mockContract.transferBatchOwnership(caller, 1n, newOwner);
    expect(result).toEqual({ value: true });
    const info = mockContract.getBatchInfo(1n);
    expect((info as { value: Batch }).value.owner).toBe(newOwner);
  });

  it("should not allow operations when paused", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    mockContract.setPaused(mockContract.admin, true);
    const result = mockContract.registerBatch(caller, "Coffee", "Colombia", 100n, []);
    expect(result).toEqual({ error: 104 });
  });

  it("should enforce max steps", () => {
    const caller = "ST2CY5V39NHDP5PWE9AT9P29AYSLFA91Y5E4143U9";
    mockContract.registerBatch(caller, "Coffee", "Colombia", 100n, []);
    for (let i = 1; i <= 50; i++) {
      mockContract.addStep(caller, 1n, `Step ${i}`, "Location", undefined);
    }
    const result = mockContract.addStep(caller, 1n, "Extra", "Location", undefined);
    expect(result).toEqual({ error: 109 });
  });
});