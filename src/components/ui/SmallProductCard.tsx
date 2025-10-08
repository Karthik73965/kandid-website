import { Product, SearchableProduct } from '@/types/models';
import { motion } from 'framer-motion';
import { Heart, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function SmallProductCard(product: SearchableProduct | Product) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );
    const [isWishlistLoading, setWishlistLoading] = useState(false);
    const [isInWishlist, setIsInWishlist] = useState(product.inWishlist);

    const router = useRouter();

    const handleWishlistToggle = async (
        product: SearchableProduct | Product
    ) => {
        console.log('Handling wishlist toggle for product:', product);
        setWishlistLoading(true);

        if (!isAuthenticated && isInitialized) {
            setTimeout(
                () => (
                    setWishlistLoading(false),
                    toast.error('Please login to add to wishlist')
                ),
                150
            );
            return;
        }

        try {
            const endpoint = isInWishlist
                ? `${backendUrl}/wishlist/delete?code=${product.code}`
                : `${backendUrl}/wishlist/add?code=${product.code}`;

            const method = isInWishlist ? 'DELETE' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: token!,
                },
                body: JSON.stringify({ code: product.code }),
            });

            if (response.ok) {
                setIsInWishlist(!isInWishlist);

                toast.success(
                    isInWishlist ? 'Removed from wishlist' : 'Added to wishlist'
                );
            } else {
                toast.error('Failed to update wishlist');
            }
        } catch (error) {
            console.error('Error updating wishlist:', error);
            toast.error('Failed to update wishlist');
        } finally {
            setWishlistLoading(false);
        }
    };
    return (
        <Link
            className='w-full'
            href={`/product/${product.code}`}
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className='bg-[#242424] w-full rounded-lg flex-shrink-0 p-2'
            >
                <div className='relative w-full'>
                    <img
                        src={product.visuals[0]?.dataURL || '/placeholder.svg'}
                        alt={product.name}
                        className='rounded-md w-full aspect-[2/3] object-cover'
                    />
                    {/* <Image
                    alt={product.name}
                    height={240}
                    width={160}
                    onClick={handleClick}
                    className='rounded-md object-cover'
                    src={product.visuals[0]?.dataURL || "/placeholder.svg"}
                /> */}
                    <span className='absolute top-1 left-1 bg-black text-white md:text-xs text-[10px] font-medium px-2 py-0.5 rounded'>
                        {'New Arrival'}
                    </span>
                </div>

                <div className='mt-2 w-full'>
                    <div className='flex justify-between items-center'>
                        <p className='md:text-sm text-xs text-gray-400 font-semibold w-full truncate'>
                            {typeof product.brand === 'string'
                                ? product.brand
                                : product.brand?.displayName}
                        </p>
                        <button
                            onClick={(e) => {
                                handleWishlistToggle(product);
                                e.preventDefault();
                            }}
                            disabled={isWishlistLoading}
                            className='p-1 hover:bg-gray-700 rounded-full transition-colors disabled:opacity-50'
                        >
                            {isWishlistLoading ? (
                                <Loader2 className='w-4 h-4 animate-spin' />
                            ) : (
                                <Heart
                                    size={20}
                                    className={`transition-colors ${
                                        isInWishlist
                                            ? 'fill-red-500 text-red-500'
                                            : 'text-gray-400 hover:text-red-400'
                                    }`}
                                />
                            )}
                        </button>
                    </div>
                    <div className='flex flex-col justify-between'>
                        <p className='md:text-sm text-xs mt-1 leading-tight w-full truncate'>
                            {product.name}
                        </p>
                        <div className='flex items-center gap-2 md:text-sm text-xs mt-1'>
                            {((product.mrp - product.sellingPrice) /
                                product.mrp) *
                                100 >
                            0 ? (
                                <>
                                    <span className='text-white font-semibold'>
                                        ₹{product.sellingPrice}
                                    </span>
                                    <span className='text-gray-400 line-through'>
                                        {product.mrp}
                                    </span>
                                    <span className='text-green-500 md:text-[13px] text-[11px] font-semibold'>
                                        {(
                                            ((product.mrp -
                                                product.sellingPrice) /
                                                product.mrp) *
                                            100
                                        ).toFixed(0)}
                                        % off
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span className='text-white font-semibold'>
                                        ₹{product.sellingPrice}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
}
