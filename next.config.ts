import type { NextConfig } from "next";

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
  key(index: number): string | null;
  readonly length: number;
};

type GlobalWithStorage = typeof globalThis & {
  localStorage?: StorageLike;
  window?: unknown;
};

const runtime = globalThis as GlobalWithStorage;

const needsLocalStoragePolyfill =
  typeof runtime.window === "undefined" &&
  (typeof runtime.localStorage === "undefined" ||
    typeof runtime.localStorage.getItem !== "function");

if (needsLocalStoragePolyfill) {
  const store = new Map<string, string>();

  const memoryStorage: StorageLike = {
    getItem(key) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key, value) {
      store.set(String(key), String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    key(index) {
      const keys = Array.from(store.keys());
      return index >= 0 && index < keys.length ? keys[index] : null;
    },
    get length() {
      return store.size;
    },
  };

  runtime.localStorage = memoryStorage;
}

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
