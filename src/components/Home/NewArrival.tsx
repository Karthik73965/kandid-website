'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, Heart, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { SmallProductCard } from '../ui/SmallProductCard';
import { ProductsResponse, SearchableProduct } from '@/types/models';

interface NewArrivalsProps {
    gender?: string;
}

export default function NewArrivals({ gender }: NewArrivalsProps) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const router = useRouter();
    const [products, setProducts] = useState<SearchableProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    useEffect(() => {
        if (!isInitialized) return;

        fetchProducts();
    }, [isAuthenticated, gender, isInitialized]);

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
                toast.error('Failed to load new arrivals');
            }
        } catch (error) {
            console.error('Error fetching new arrivals:', error);
            toast.error('Failed to load new arrivals');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='px-4 py-4 text-white'>
            <button
                className='cursor-pointer'
                onClick={() => {
                    router.push('/search');
                }}
            >
                <h2 className='md:text-2xl text-xl font-roboto mb-3 flex gap-2 items-center'>
                    New Arrivals
                    <ChevronRight size={20} />
                </h2>
            </button>

            {/* Loading State */}
            {isLoading ? (
                <div className='flex items-center justify-center py-8'>
                    <Loader2 className='w-6 h-6 animate-spin mr-2' />
                    <span className='text-gray-400'>
                        Loading new arrivals...
                    </span>
                </div>
            ) : (
                /* Product Cards */
                <div className='flex gap-4 overflow-x-auto scrollbar-hide font-inter'>
                    {products.length === 0 ? (
                        <div className='text-center py-8 w-full'>
                            <p className='text-gray-400'>
                                No new arrivals found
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
