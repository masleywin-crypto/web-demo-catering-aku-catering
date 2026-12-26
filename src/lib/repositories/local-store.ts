import fs from "fs/promises";
import path from "path";
import { createInitialSeedData } from "../seed-data";
import type { DemoStoreSchema } from "../types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "demo-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function atomicWriteJson(data: DemoStoreSchema): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_FILE}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tempPath, STORE_FILE);
}

async function ensureStoreFile(): Promise<DemoStoreSchema> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as DemoStoreSchema;
    if (!parsed || !parsed.settings || !Array.isArray(parsed.menuItems)) {
      throw new Error("Invalid demo store shape");
    }
    return parsed;
  } catch {
    const seed = createInitialSeedData();
    await atomicWriteJson(seed);
    return seed;
  }
}

export async function readLocalStore(): Promise<DemoStoreSchema> {
  return ensureStoreFile();
}

export async function mutateLocalStore<T>(
  mutator: (current: DemoStoreSchema) => { next: DemoStoreSchema; result: T }
): Promise<T> {
  const op = writeQueue.then(async () => {
    const current = await ensureStoreFile();
    const { next, result } = mutator(current);
    await atomicWriteJson(next);
    return result;
  });

  writeQueue = op.catch(() => undefined);
  return op;
}

export async function resetLocalStoreToSeed(): Promise<DemoStoreSchema> {
  return mutateLocalStore(() => {
    const seed = createInitialSeedData();
    return { next: seed, result: seed };
  });
}
