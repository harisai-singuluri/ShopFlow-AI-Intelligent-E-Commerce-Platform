"use client";

import { useCallback, useEffect, useState } from "react";
import { productService } from "@/services/product.service";
import type { DataMode } from "@/types/auth";
import type { PageResponse, Product, ProductRequest } from "@/types/product";

interface UseProductsOptions {
  mode: DataMode;
  token?: string | null;
  page?: number;
  size?: number;
  sort?: string;
}

const EMPTY_PAGE: PageResponse<Product> = {
  content: [],
  totalElements: 0,
  totalPages: 1,
  number: 0,
  size: 20,
  first: true,
  last: true,
  empty: true,
};

export function useProducts({
  mode,
  token,
  page = 0,
  size = 20,
  sort = "createdAt,desc",
}: UseProductsOptions) {
  const [pageData, setPageData] = useState<PageResponse<Product>>(EMPTY_PAGE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await productService.list({ page, size, sort }, mode);
      setPageData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load products.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [mode, page, size, sort]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createProduct = useCallback(
    async (request: ProductRequest): Promise<Product> => {
      const created = await productService.create(request, token, mode);
      await refresh();
      return created;
    },
    [token, mode, refresh],
  );

  const updateProduct = useCallback(
    async (id: string, request: ProductRequest): Promise<Product> => {
      const updated = await productService.update(id, request, token, mode);
      await refresh();
      return updated;
    },
    [token, mode, refresh],
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<void> => {
      await productService.remove(id, token, mode);
      await refresh();
    },
    [token, mode, refresh],
  );

  return {
    products: pageData.content,
    totalElements: pageData.totalElements,
    totalPages: Math.max(1, pageData.totalPages),
    page: pageData.number,
    size: pageData.size,
    isLoading,
    error,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
  };
}
