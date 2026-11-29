
import { ClothingItem, BaseModel, Outfit, UserProfile, ClothingType } from '../types';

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
  getClothes: async (): Promise<ClothingItem[]> => {
    let list = await getAll<ClothingItem>(STORES.CLOTHES);
    if (list.length === 0) {
      const defaultClothes: ClothingItem[] = [
        {
          id: 'shirt_1',
          name: 'Green Casual Shirt',
          type: ClothingType.SHIRT,
          imageBase64: 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#1e293b"/><path d="M 40 40 L 80 40 L 100 60 L 120 40 L 160 40 L 180 80 L 150 90 L 150 160 L 50 160 L 50 90 L 20 80 Z" fill="#22c55e"/><text x="100" y="185" fill="white" font-family="sans-serif" font-size="12" text-anchor="middle">Green Casual Shirt</text></svg>`)
        },
        {
          id: 'pants_1',
          name: 'Blue Denim Jeans',
          type: ClothingType.PANTS,
          imageBase64: 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#1e293b"/><path d="M 60 40 L 140 40 L 140 170 L 110 170 L 100 90 L 90 170 L 60 170 Z" fill="#3b82f6"/><text x="100" y="185" fill="white" font-family="sans-serif" font-size="12" text-anchor="middle">Blue Denim Jeans</text></svg>`)
        }
      ];
      for (const item of defaultClothes) {
        await put(STORES.CLOTHES, item);
      }
      list = defaultClothes;
    }
    return list;
  },
  saveClothing: (item: ClothingItem) => put(STORES.CLOTHES, item),
  deleteClothing: (id: string) => remove(STORES.CLOTHES, id),

  getModels: async (): Promise<BaseModel[]> => {
    let list = await getAll<BaseModel>(STORES.MODELS);
    if (list.length === 0) {
      const defaultModels: BaseModel[] = [
        {
          id: 'model_1',
          name: 'Default Avatar Silhouette',
          imageBase64: 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><rect width="400" height="500" fill="#0f172a"/><circle cx="200" cy="120" r="50" fill="#f87171"/><path d="M 120 220 L 280 220 L 290 350 L 110 350 Z" fill="#38bdf8"/><rect x="140" y="350" width="40" height="120" fill="#f43f5e"/><rect x="220" y="350" width="40" height="120" fill="#f43f5e"/><text x="200" y="40" fill="white" font-family="sans-serif" font-size="20" text-anchor="middle">Base Model Avatar</text></svg>`)
        }
      ];
      for (const item of defaultModels) {
        await put(STORES.MODELS, item);
      }
      list = defaultModels;
    }
    return list;
  },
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
