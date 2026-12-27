export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  availableQuantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  sku: string;
  name: string;
  description?: string;
  price: number;
  availableQuantity: number;
}

/**
 * Matches Spring Data's serialized `Page<T>` response body.
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ProductListParams {
  page?: number;
  size?: number;
  sort?: string;
}
