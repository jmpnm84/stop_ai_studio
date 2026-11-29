import type { AppMode, ReferenceItem } from '../types.ts';

const DB_NAME = 'TrigoStopDB';
const NORMAL_STORE = 'referencias';
const INCOMING_STORE = 'referencias_incoming';
const DB_VERSION = 2;

function getStoreName(mode: AppMode): string {
  return mode === 'incoming' ? INCOMING_STORE : NORMAL_STORE;
}

function getSeededFlagKey(mode: AppMode): string {
  return mode === 'incoming'
    ? 'trigo_stop_incoming_db_seeded_v1'
    : 'trigo_stop_db_seeded_v1';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(NORMAL_STORE)) {
        db.createObjectStore(NORMAL_STORE, { keyPath: 'ref' });
      }
      if (!db.objectStoreNames.contains(INCOMING_STORE)) {
        db.createObjectStore(INCOMING_STORE, { keyPath: 'ref' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Erro ao abrir IndexedDB'));
  });
}

export async function getAllCachedRefs(
  mode: AppMode = 'normal'
): Promise<ReferenceItem[]> {
  const storeName = getStoreName(mode);
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () =>
        resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function replaceCachedRefs(
  items: ReferenceItem[],
  mode: AppMode = 'normal'
): Promise<void> {
  const storeName = getStoreName(mode);
  const flagKey = getSeededFlagKey(mode);
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      for (const item of items) {
        if (item.ref) {
          store.put({
            ref: String(item.ref),
            peca: String(item.peca || ''),
          });
        }
      }
      tx.oncomplete = () => {
        try {
          localStorage.setItem(flagKey, '1');
        } catch {
          // ignore storage quota
        }
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Cache failure should not block primary UI flow
  }
}

export async function loadOrSeedStaticRefs(
  seedItems: ReferenceItem[],
  mode: AppMode = 'normal'
): Promise<ReferenceItem[]> {
  const cached = await getAllCachedRefs(mode);
  const flagKey = getSeededFlagKey(mode);
  let alreadySeeded = false;
  try {
    alreadySeeded = localStorage.getItem(flagKey) === '1';
  } catch {
    alreadySeeded = false;
  }

  if (cached.length > 0 || alreadySeeded) {
    return cached;
  }

  const normalized = seedItems
    .map((item) => ({
      ref: String(item?.ref ?? '').trim(),
      peca: String(item?.peca ?? '').trim(),
    }))
    .filter((item) => item.ref.length > 0);

  await replaceCachedRefs(normalized, mode);
  return normalized;
}
