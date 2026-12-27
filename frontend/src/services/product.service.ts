import { apiRequest } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { demoProductsStore } from "@/lib/demo-products";
import type { DataMode } from "@/types/auth";
import type {
  PageResponse,
  Product,
  ProductListParams,
  ProductRequest,
} from "@/types/product";

function buildQuery(params: ProductListParams): string {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.size !== undefined) query.set("size", String(params.size));
  if (params.sort) query.set("sort", params.sort);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

function normalizeRequest(request: ProductRequest): ProductRequest {
  return {
    sku: request.sku.trim().toUpperCase(),
    name: request.name.trim(),
    description: request.description?.trim() || undefined,
    price: Number(request.price),
    availableQuantity: Math.trunc(Number(request.availableQuantity)),
  };
}

export const productService = {
  async list(
    params: ProductListParams = {},
    mode: DataMode = "live",
  ): Promise<PageResponse<Product>> {
    if (mode === "demo") {
      return demoProductsStore.list(params);
    }
    return apiRequest<PageResponse<Product>>(
      `${API_ENDPOINTS.products.base}${buildQuery(params)}`,
      { method: "GET" },
    );
  },

  async getById(id: string, mode: DataMode = "live"): Promise<Product> {
    if (mode === "demo") {
      return demoProductsStore.getById(id);
    }
    return apiRequest<Product>(API_ENDPOINTS.products.byId(id), {
      method: "GET",
    });
  },

  async create(
    request: ProductRequest,
    token?: string | null,
    mode: DataMode = "live",
  ): Promise<Product> {
    const payload = normalizeRequest(request);
    if (mode === "demo") {
      return demoProductsStore.create(payload);
    }
    return apiRequest<Product>(API_ENDPOINTS.products.base, {
      method: "POST",
      token,
      body: payload,
    });
  },

  async update(
    id: string,
    request: ProductRequest,
    token?: string | null,
    mode: DataMode = "live",
  ): Promise<Product> {
    const payload = normalizeRequest(request);
    if (mode === "demo") {
      return demoProductsStore.update(id, payload);
    }
    return apiRequest<Product>(API_ENDPOINTS.products.byId(id), {
      method: "PUT",
      token,
      body: payload,
    });
  },

  async remove(
    id: string,
    token?: string | null,
    mode: DataMode = "live",
  ): Promise<void> {
    if (mode === "demo") {
      return demoProductsStore.remove(id);
    }
    await apiRequest<null>(API_ENDPOINTS.products.byId(id), {
      method: "DELETE",
      token,
    });
  },
};
