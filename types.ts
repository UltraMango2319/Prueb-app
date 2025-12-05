export enum ClothingType {
  SHIRT = 'Shirt',
  PANTS = 'Pants',
  DRESS = 'Dress',
  SHOES = 'Shoes',
  ACCESSORY = 'Accessory',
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

export interface GenerationResult {
  imageUrl: string;
  timestamp: number;
}
