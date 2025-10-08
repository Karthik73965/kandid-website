'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import { SmallProductCard } from '../ui/SmallProductCard';
import { ProductsResponse, SearchableProduct } from '@/types/models';
import { useRouter } from 'next/navigation';
import { div } from 'framer-motion/client';

const filters = [
    { label: 'Under 999', priceFrom: 0, priceTo: 999 },
    { label: 'Under 1299', priceFrom: 0, priceTo: 1299 },
    { label: 'Under 1599', priceFrom: 0, priceTo: 1599 },
    { label: 'Under 1999', priceFrom: 0, priceTo: 1999 },
];

interface TopPicksProps {
    gender?: string;
}

export default function TopPicks({ gender }: TopPicksProps) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [selected, setSelected] = useState(filters[0]);
    const [products, setProducts] = useState<SearchableProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    useEffect(() => {
        if (!isInitialized) return;
        fetchProducts();
    }, [isAuthenticated, gender, isInitialized, selected, router]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };

            if (isAuthenticated && token) {
                headers.Authorization = token;
            }

            const response = await fetch(
                `${backendUrl}/products?pg=0&pgsize=10`,
                {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        priceFrom: selected.priceFrom,
                        priceTo: selected.priceTo,
                        ...(gender && { gender: [gender] }),
                    }),
                }
            );

            if (response.ok) {
                const data: ProductsResponse = await response.json();
                let filteredProducts = data.products || [];
                if (gender) {
                    filteredProducts = filteredProducts.filter(
                        (product) => product.gender === gender
                    );
                }
                setProducts(filteredProducts.slice(0, 5));
            } else {
                toast.error('Failed to load products');
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to load products');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='px-4 py-4 text-white'>
            <button
                className='cursor-pointer'
                onClick={() =>
                    router.push(
                        '/search?priceTo=' +
                            selected.priceTo +
                            '&gender=' +
                            gender
                    )
                }
            >
                <h2 className='md:text-2xl text-xl font-roboto mb-3 flex gap-2 items-center'>
                    Top Picks {selected.label.toLowerCase()}{' '}
                    <ChevronRight size={20} />
                </h2>
            </button>

            {/* Filter Pills */}
            <div className='flex gap-2 overflow-x-auto scrollbar-hide mb-4'>
                {filters.map((filter) => (
                    <button
                        key={filter.label}
                        onClick={() => setSelected(filter)}
                        disabled={isLoading}
                        className={`px-4 py-1 font-roboto rounded-full md:text-sm whitespace-nowrap border cursor-pointer transition-colors cursor-pointer${
                            selected.label === filter.label
                                ? 'bg-[#2E2E2E] text-white font-medium'
                                : 'border-gray-600 text-gray-300 hover:border-gray-500'
                        } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Loading State */}
            {isLoading ? (
                <div className='flex items-center justify-center py-8'>
                    <Loader2 className='w-6 h-6 animate-spin mr-2' />
                    <span className='text-gray-400'>Loading products...</span>
                </div>
            ) : (
                /* Product Cards */
                <div className='flex gap-4 font-inter overflow-x-auto scrollbar-hide'>
                    {products.length === 0 ? (
                        <div className='text-center py-8 w-full'>
                            <p className='text-gray-400'>
                                No products found in this price range
                            </p>
                        </div>
                    ) : (
                        products.map((product, index) => (
                            <div
                                key={index}
                                className='min-w-[160px]'
                            >
                                <SmallProductCard {...product} />
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
