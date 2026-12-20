export interface Item {
  id: number;
  name: string;
  category: string;
  brand: string;
  quantity: number;
  created_by: number;
}

export interface ItemPayload {
  name: string;
  category: string;
  brand: string;
  quantity: number;
}

export interface ItemPage {
  page: number;
  limit: number;
  total: number;
  items: Item[];
}