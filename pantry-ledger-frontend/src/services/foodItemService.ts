
const API_URL = (
  import.meta.env.VITE_API_URL ||
  'https://pantry-ledger.onrender.com/api/items'
).replace(/\/$/, '');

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
    throw new Error(
      text || `Request failed: ${response.status}`
    );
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

  // Get all food items
  getAll: () =>
    request<BackendFoodItem[]>(''),

  // Add a food item
  add: (item: NewFoodItem) =>
    request<BackendFoodItem>('', {
      method: 'POST',
      body: JSON.stringify(item),
    }),

  // Update food item status
  updateStatus: (id: number, status: string) =>
    request<BackendFoodItem>(
      `/${id}/status?status=${encodeURIComponent(status)}`,
      { method: 'PUT' }
    ),

  // Delete a food item
  delete: (id: number) =>
    request<string>(`/${id}`, {
      method: 'DELETE',
    }),
};
