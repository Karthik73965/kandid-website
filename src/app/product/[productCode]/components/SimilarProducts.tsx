import { motion } from 'framer-motion';
import { ChevronRight, Heart } from 'lucide-react';
import { SmallProductCard } from '@/components/ui/SmallProductCard';
import { useEffect, useState } from 'react';
import { SearchableProduct } from '@/types/models';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useRouter } from 'next/navigation';

export default function SimilarProducts() {
    const [products, setProducts] = useState<Array<SearchableProduct>>([]);
    const router = useRouter();
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );
    useEffect(() => {
        fetchSimilarProducts();
    }, []);

    const fetchSimilarProducts = async () => {
        try {
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };

            if (isAuthenticated && token) {
                headers.Authorization = token;
            }
            const response = await fetch(
                `${backendUrl}/products?pg=0&pgsize=5`,
                {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify({ sortType: 'ASC' }),
                }
            );
            if (!response.ok) {
                throw new Error('Failed to fetch similar products');
            }
            const data = await response.json();
            setProducts(data.products);
        } catch (error) {
            console.error('Error fetching similar products:', error);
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
                <h2 className='text-lg font-bold mb-3  flex gap-x-3'>
                    View Similar Products{' '}
                    <ChevronRight
                        size={20}
                        className='mt-1'
                    />
                </h2>
            </button>
            {/* Product Cards */}
            <div className='flex gap-4 overflow-x-auto scrollbar-hide'>
                {products.map((product, index) => (
                    <div
                        key={index}
                        className='min-w-[160px]'
                    >
                        <SmallProductCard {...product} />
                    </div>
                ))}
            </div>
        </div>
    );
}
