export enum ClothingType {
  SHIRT = 'Shirt',
  PANTS = 'Pants',
  DRESS = 'Dress',
  SHOES = 'Shoes',
  ACCESSORY = 'Accessory',
  SWEATER = 'Sweater',
  JACKET = 'Jacket',
  FULL_BODY = 'Full Body',
  COSTUME = 'Costume',
  FOOTWEAR = 'Footwear',
  OUTFIT_REFERENCE = 'Outfit Reference',
  OTHER = 'Other'
}

export interface ClothingItem {
  id: string;
  name: string;
  type: ClothingType;
  imageBase64: string;
}

export interface BaseModel {
  id: string;
  name: string;
  imageBase64: string;
}

export interface Outfit {
  id: string;
  imageBase64: string;
  timestamp: number;
  modelId: string;
  clothingIds: string[];
  devPrompt?: string;
  devInputImages?: string[];
}

// Credits removed. We keep UserProfile simple for now, potentially for settings later.
export interface UserProfile {
  // Future profile settings can go here
  displayName?: string;
}

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
