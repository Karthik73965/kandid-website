'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Loader2, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Product } from '@/types/models';
import { SmallProductCard } from '@/components/ui/SmallProductCard';

interface WishlistResponse {
    customerPhone: number;
    products: Product[];
}

export default function WishlistPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());

    const router = useRouter();
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    // Redirect if not authenticated
    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace(
                '/auth/login' +
                    `?callbackUrl=${encodeURIComponent(window.location.href)}`
            );
        } else if (isInitialized && isAuthenticated && token) {
            fetchWishlist();
        }
    }, [isInitialized, isAuthenticated, token, router]);

    if (!isInitialized) {
        return (
            <div className='flex items-center justify-center h-screen text-white '>
                <Loader2 className='w-6 h-6 animate-spin mr-2' />
                Initializing...
            </div>
        );
    }

    if (!isAuthenticated) return null;

    const fetchWishlist = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${backendUrl}/wishlist`, {
                method: 'GET',
                headers: {
                    Authorization: `${token}`,
                },
            });

            if (response.ok) {
                const data: WishlistResponse = await response.json();
                setWishlistItems(data.products || []);
            } else if (response.status === 500) {
                // Wishlist not found - empty wishlist
                setWishlistItems([]);
            } else {
                toast.error('Failed to load wishlist');
            }
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            toast.error('Failed to load wishlist');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveFromWishlist = async (productCode: string) => {
        setRemovingItems((prev) => new Set(prev).add(productCode));

        try {
            const response = await fetch(
                `${backendUrl}/wishlist/delete?code=${productCode}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `${token}`,
                    },
                    body: JSON.stringify({ code: productCode }),
                }
            );

            if (response.ok) {
                // Immediately remove from UI
                setWishlistItems((prev) =>
                    prev.filter((item) => item.code !== productCode)
                );
                toast.success('Removed from wishlist');
            } else {
                toast.error('Failed to remove from wishlist');
            }
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            toast.error('Failed to remove from wishlist');
        } finally {
            setRemovingItems((prev) => {
                const newSet = new Set(prev);
                newSet.delete(productCode);
                return newSet;
            });
        }
    };

    const handleBack = () => {
        router.back();
    };

    if (isLoading) {
        return (
            <div className='min-h-screen  text-white'>
                <header className='sticky top-0 z-50  border-b border-gray-800 px-4 py-3'>
                    <div className='flex items-center'>
                        <button
                            onClick={handleBack}
                            className='text-white p-1 -ml-1 mr-3'
                        >
                            <ArrowLeft className='w-6 h-6' />
                        </button>
                        <h1 className='text-lg font-semibold'>My Wishlist</h1>
                    </div>
                </header>

                <div className='flex items-center justify-center py-20'>
                    <Loader2 className='w-8 h-8 animate-spin mr-2' />
                    <span className='text-gray-400'>
                        Loading your wishlist...
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen mt-[40px] text-white'>
            {/* Content */}
            <div className='px-4 py-6'>
                {wishlistItems.length === 0 ? (
                    /* Empty State */
                    <div className='flex flex-col items-center justify-center py-20 text-center'>
                        <div className='w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4'>
                            <Heart className='w-10 h-10 text-gray-600' />
                        </div>
                        <h2 className='text-xl font-semibold mb-2'>
                            Your wishlist is empty
                        </h2>
                        <p className='text-gray-400 mb-6 max-w-sm'>
                            Save items you love by tapping the heart icon when
                            browsing products
                        </p>
                        <button
                            onClick={() => router.push('/')}
                            className='btn-bg text-black px-6 py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors flex items-center gap-2'
                        >
                            <ShoppingBag className='w-4 h-4' />
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    /* Product Grid */
                    <div className='grid grid-cols-2 gap-4 place-items-center'>
                        {wishlistItems.map((product, index) => (
                            <SmallProductCard
                                key={index}
                                {...product}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
