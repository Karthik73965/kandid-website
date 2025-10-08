"use client";

import { RootState } from "@/store/store";
import { SearchableProduct, ProductsResponse } from "@/types/models";
import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";

interface UseProductsSearchProps {
    searchText: string;
    pageSize?: number;
    filters?: Record<string, unknown>;
    sortType?: string;
    scrollLock?: React.RefObject<boolean>;
}

export function useProductsSearch({
    searchText,
    pageSize = 10,
    filters = {},
    scrollLock,
    sortType,
}: UseProductsSearchProps) {

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL
    const [data, setData] = useState<ProductsResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { isAuthenticated, token, isInitialized } = useSelector(
        (state: RootState) => state.auth
    );


    const fetchProducts = useCallback(
        async (page: number, append = false) => {
            if (filters === null) return;
            append ? setLoadingMore(true) : setLoading(true);
            setError(null);

            try {
                const headers: HeadersInit = {
                    "Content-Type": "application/json",
                    ...(isAuthenticated && token ? { Authorization: token } : {}),
                };

                const requestBody = { ...filters, sortType: sortType };

                const response = await fetch(
                    `${backendUrl}/products?search=${encodeURIComponent(
                        searchText
                    )}&pg=${page}&pgsize=${pageSize}`,
                    {
                        method: "POST",
                        headers,
                        body: JSON.stringify(requestBody),
                    }
                );

                if (!response.ok) throw new Error("Failed to fetch products");

                const result: ProductsResponse = await response.json();
                scrollLock!.current = false; // Reset scroll lock after fetch
                setData((prev) =>
                    append && prev
                        ? { ...prev, products: [...prev.products, ...result.products] }
                        : result
                );
            } catch (err) {
                console.error("Products fetch error:", err);
                setError(err instanceof Error ? err.message : "An error occurred");
            } finally {
                append ? setLoadingMore(false) : setLoading(false);
            }
        },
        [filters, searchText, pageSize, sortType]
    );

    const loadMore = useCallback((nextPage: number) => {
        if (!data || loading || loadingMore) return;
        if (data.products.length >= data.total) return;

        fetchProducts(nextPage, true);
    }, [data, loadingMore, fetchProducts, pageSize]);

    // Initial fetch
    useEffect(() => {
        setData(null);
        fetchProducts(0);
    }, [filters, sortType]);

    return { data, loading, loadingMore, error, loadMore };
}
