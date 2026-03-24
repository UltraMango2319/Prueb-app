
import { ClothingItem, BaseModel, Outfit, UserProfile } from '../types';

const DB_NAME = 'PruebateloDB';
const DB_VERSION = 1;
const STORES = {
  CLOTHES: 'clothes',
  MODELS: 'models',
  OUTFITS: 'outfits',
  PROFILE: 'profile'
};

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      if (!db.objectStoreNames.contains(STORES.CLOTHES)) {
        db.createObjectStore(STORES.CLOTHES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.MODELS)) {
        db.createObjectStore(STORES.MODELS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.OUTFITS)) {
        db.createObjectStore(STORES.OUTFITS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.PROFILE)) {
        db.createObjectStore(STORES.PROFILE, { keyPath: 'key' });
      }
    };
  });
};

const getAll = async <T>(storeName: string): Promise<T[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(request.error);
  });
};

const put = async (storeName: string, item: any): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(item);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

const remove = async (storeName: string, id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const storage = {
  getClothes: () => getAll<ClothingItem>(STORES.CLOTHES),
  saveClothing: (item: ClothingItem) => put(STORES.CLOTHES, item),
  deleteClothing: (id: string) => remove(STORES.CLOTHES, id),

  getModels: () => getAll<BaseModel>(STORES.MODELS),
  saveModel: (item: BaseModel) => put(STORES.MODELS, item),
  deleteModel: (id: string) => remove(STORES.MODELS, id),

  getOutfits: () => getAll<Outfit>(STORES.OUTFITS),
  saveOutfit: (item: Outfit) => put(STORES.OUTFITS, item),
  deleteOutfit: (id: string) => remove(STORES.OUTFITS, id),

  getProfile: async (): Promise<UserProfile | null> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.PROFILE, 'readonly');
      const store = transaction.objectStore(STORES.PROFILE);
      const request = store.get('user_main');
      request.onsuccess = () => resolve(request.result ? request.result.data : null);
      request.onerror = () => reject(request.error);
    });
  },
  saveProfile: (profile: UserProfile) => put(STORES.PROFILE, { key: 'user_main', data: profile }),

  // New methods for Import/Export/Clear
  clearAllData: async (): Promise<void> => {
    const db = await openDB();
    const storeNames = [STORES.CLOTHES, STORES.MODELS, STORES.OUTFITS, STORES.PROFILE];
    const transaction = db.transaction(storeNames, 'readwrite');
    
    return Promise.all(storeNames.map(store => {
      return new Promise<void>((resolve, reject) => {
        transaction.objectStore(store).clear().onsuccess = () => resolve();
      });
    })).then(() => {});
  },

  importData: async (data: { clothes: ClothingItem[], models: BaseModel[], outfits: Outfit[] }) => {
    const db = await openDB();
    const transaction = db.transaction([STORES.CLOTHES, STORES.MODELS, STORES.OUTFITS], 'readwrite');
    
    // Clear existing (optional strategy, but cleaner for restore)
    // For now, we will merge/overwrite based on ID
    
    data.clothes.forEach(item => transaction.objectStore(STORES.CLOTHES).put(item));
    data.models.forEach(item => transaction.objectStore(STORES.MODELS).put(item));
    data.outfits.forEach(item => transaction.objectStore(STORES.OUTFITS).put(item));
    
    return new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
  }
};
