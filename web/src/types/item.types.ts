// Outgoing (Frontend -> Backend)
export interface ItemPayload {
  name: string;
  category: string;
  quantity: number;
}

// Incoming (Backend -> Frontend)
export interface Item {
  id: number;
  name: string;
  category: string;
  quantity: number;
  created_by: number;
}

export interface ItemPage {
  page: number;
  limit: number;
  total: number;
  items: Item[];
}