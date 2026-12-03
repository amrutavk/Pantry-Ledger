
const API_URL = 'http://localhost:8080/api/items';

export interface BackendFoodItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  wastedQuantity: number;
  donatedQuantity: number;
  purchaseDate: string;
  expiryDate: string;
  status: string;
  expiryStatus?: string;
}

export type NewFoodItem = {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  wastedQuantity: number;
  donatedQuantity: number;
  purchaseDate: string;
  expiryDate: string;
  status: string;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || `Request failed: ${response.status}`);
  }

  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

export const foodItemService = {
  getAll: () =>
    request<BackendFoodItem[]>(''),

  add: (item: NewFoodItem) =>
    request<BackendFoodItem>('', {
      method: 'POST',
      body: JSON.stringify(item),
    }),

  updateStatus: (id: number, status: string) =>
    request<BackendFoodItem>(
      `/${id}/status?status=${encodeURIComponent(status)}`,
      { method: 'PUT' }
    ),

  delete: (id: number) =>
    request<string>(`/${id}`, {
      method: 'DELETE',
    }),
};
