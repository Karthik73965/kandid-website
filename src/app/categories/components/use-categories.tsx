"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

interface CategoryResponse {
    [categoryName: string]: Array<{
        [subcategoryName: string]: string;
    }>;
}

export interface Subcategory {
    id: string;
    name: string;
    image: string;
}

export interface Category {
    id: string;
    name: string;
    subcategories: Subcategory[];
}

export function useCategories(gender?: "MAN" | "WOMAN") {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { isAuthenticated, token } = useSelector(
        (state: RootState) => state.auth
    );

    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError(null);

            const headers: HeadersInit = {
                "Content-Type": "application/json",
            };

            if (isAuthenticated && token) {
                headers["Authorization"] = `${token}`;
            }

            const url = new URL(`${backendUrl}/products/categories`);
            if (gender) {
                url.searchParams.append("gender", gender);
            }

            const response = await fetch(url.toString(), {
                method: "GET",
                headers,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(
                    errorData.error ||
                        `Failed to fetch categories: ${response.status}`
                );
            }

            const data: CategoryResponse = await response.json();

            const transformedCategories: Category[] = Object.entries(data).map(
                ([categoryName, subcategoriesArray]) => {
                    const subcategories: Subcategory[] = subcategoriesArray.map(
                        (subcat, index) => {
                            const [name, image] = Object.entries(subcat)[0];
                            return {
                                id: `${categoryName.toLowerCase()}-${name
                                    .toLowerCase()
                                    .replace(/\s+/g, "-")}-${index}`,
                                name,
                                image,
                            };
                        }
                    );

                    return {
                        id: categoryName.toLowerCase().replace(/\s+/g, "-"),
                        name: categoryName,
                        subcategories,
                    };
                }
            );

            setCategories(transformedCategories);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to fetch categories"
            );
            console.error("Categories fetch error:", err);

            setCategories([
                {
                    id: "topwear",
                    name: "Topwear",
                    subcategories: [
                        {
                            id: "tshirt",
                            name: "T-Shirts",
                            image: "/icons/top.svg",
                        },
                        {
                            id: "shirts",
                            name: "Shirts",
                            image: "/icons/top.svg",
                        },
                        {
                            id: "hoodies",
                            name: "Hoodies",
                            image: "/icons/top.svg",
                        },
                    ],
                },
                {
                    id: "bottomwear",
                    name: "Bottomwear",
                    subcategories: [
                        { id: "jeans", name: "Jeans", image: "/icons/top.svg" },
                        {
                            id: "trousers",
                            name: "Trousers",
                            image: "/icons/top.svg",
                        },
                        {
                            id: "joggers",
                            name: "Joggers",
                            image: "/icons/top.svg",
                        },
                    ],
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [gender, isAuthenticated, token]);

    return { categories, loading, error, refetch: () => fetchCategories() };
}
