'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import SwipeSlider from './components/SwipeSlider';
import SimilarProducts from './components/SimilarProducts';
import {
    Box,
    ChevronRight,
    Heart,
    Loader2,
    Share2,
    Shield,
    ShoppingCart,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';
import { CartProduct, Product } from '@/types/models';
import { setCookie } from 'cookies-next';

// Color mapping for common colors
const colorMap: Record<string, string> = {
    Peach: '#FFCBA4',
    Green: '#4A5D23',
    Blue: '#1E40AF',
    Purple: '#7C3AED',
    Black: '#000000',
    Red: '#DC2626',
    White: '#FFFFFF',
    Yellow: '#FCD34D',
    Pink: '#EC4899',
    Orange: '#F97316',
    Brown: '#92400E',
    Grey: '#6B7280',
};

export default function ProductPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const contentRef = useRef<HTMLDivElement>(null);
    const params = useParams();
    const router = useRouter();
    const productCode = params.productCode as string;
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedSize, setSelectedSize] = useState<string | null>('');
    const [selectedColor, setSelectedColor] = useState('');
    const [rating, useRating] = useState(4.7);
    const [wishlist, setwishlist] = useState(false);
    const [reviews] = useState(8200);
    const [WishlistLoading, setWishlistLoading] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    useEffect(() => {
        if (!productCode || !isInitialized) return; // wait until initialized

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (isAuthenticated && token) {
            headers['Authorization'] = token;
        }

        const fetchProduct = async () => {
            try {
                setLoading(true);
                const response = await fetch(
                    `${backendUrl}/products/${productCode}`,
                    { headers }
                );

                if (!response.ok) {
                    throw new Error('Product not found');
                }

                const productData: Product = await response.json();
                setProduct(productData);

                // default size
                if (productData.inWishlist) {
                    setwishlist(true);
                }
                if (productData.inventory?.length > 0) {
                    const availableItem = productData.inventory.find(
                        (item) => item.availableStock > 0
                    );
                    setSelectedSize(availableItem ? availableItem.size : null);
                }

                // default color
                if (productData.color) {
                    setSelectedColor(productData.color);
                }
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to fetch product'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [productCode, isInitialized, isAuthenticated, token]);

    const addTocart = async (isbuyNow: boolean) => {
        try {
            if (!isAuthenticated && !token) {
                if (isbuyNow) {
                    return toast.error('Please login to buy now');
                }
                return toast.error('Please login to add to the cart');
            }
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };

            if (isAuthenticated && token) {
                headers.Authorization = token;
            }

            const selectedInventory = product?.inventory.find(
                (x) => x.size === selectedSize
            );

            const requestBody = {
                sku: selectedInventory?.sku || '',
                quantity: 1,
            };

            const response = await fetch(`${backendUrl}/cart/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `${token as string}`, // add your JWT token here
                },
                body: JSON.stringify(requestBody),
            });

            if (response.ok) {
                response
                    .json()
                    .then((data: CartProduct[]) =>
                        setCookie('cart_item_count', data.length.toString())
                    );
                if (isbuyNow) {
                    setTimeout(() => {
                        router.push('/cart');
                    }, 2000);
                } else {
                    toast.success('Added to cart!', {
                        duration: 2000,
                        position: 'top-center',
                    });
                }
            } else {
                if (!isbuyNow) {
                    toast.error('Failed to add to cart .');
                } else {
                    toast.error('Failed to buy now  .');
                }
            }
        } catch (error) {
            console.error('Error fetching new arrivals:', error);
            toast.error('Failed to add tp cart .');
        }
    };
    const handleAddToCart = () => {
        addTocart(false);
    };

    const handleShare = () => {
        const url = window.location.href; // current page URL

        navigator.clipboard
            .writeText(url)
            .then(() => {
                toast.success('Link copied to clipboard!');
            })
            .catch(() => {
                toast.error('Failed to copy link');
            });
    };

    const handleWishlistToggle = async (product: Product) => {
        if (!isAuthenticated) {
            toast.error('Please log in to add items to wishlist');
            return;
        }

        setWishlistLoading(true);
        try {
            const endpoint = wishlist
                ? `${backendUrl}/wishlist/delete?code=${product.code}`
                : `${backendUrl}/wishlist/add?code=${product.code}`;

            const method = wishlist ? 'DELETE' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: token!,
                },
                body: JSON.stringify({ code: product.code }),
            });

            if (response.ok) {
                setwishlist((prev) => !prev);

                toast.success(
                    wishlist ? 'Removed from wishlist' : 'Added to wishlist'
                );
            } else {
                toast.error('Failed to update wishlist');
            }
        } catch (error) {
            console.error('Error updating wishlist:', error);
            toast.error('Failed to add to wishlist');
        } finally {
            setWishlistLoading(false);
        }
    };

    const handleBuyNow = () => {
        addTocart(true);
    };

    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <div className='w-8 h-8 border-4 border-gray-200 border-t-yellow-400 rounded-full animate-spin'></div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <div className='text-center'>
                    <h1 className='text-2xl font-bold text-gray-800 mb-2'>
                        Product Not Found
                    </h1>
                    <p className='text-gray-600'>
                        {error || 'The requested product could not be found.'}
                    </p>
                </div>
            </div>
        );
    }

    // Calculate discount percentage
    const discountPercentage = Math.round(
        ((product.mrp - (product.sellingPrice || product.mrp)) / product.mrp) *
            100
    );

    // Get color hex code
    const getColorHex = (colorName: string) => {
        return colorMap[colorName] || '#CCCCCC';
    };

    const state = {
        x: null as null | number,
        y: null as null | number,
        horizontal: null as null | boolean,
    };
    // Get available colors from product
    const availableColors =
        product.colors && product.colors.length > 0
            ? product.colors.map((c) => ({
                  id: c.productCode,
                  name: c.colorCode || product.color,
                  value: c.color,
              }))
            : [
                  {
                      id: productCode,
                      name: product.color,
                      value: getColorHex(product.color),
                  },
              ];

    return (
        <div className='min-h-screen pt-[60px]'>
            <div className='relative w-full  mx-auto p-2'>
                {/* Top-right icons */}
                <div className='absolute top-4 right-6 flex space-x-3 z-10 rounded-full bg-black/10 px-2 py-2'>
                    <button
                        onClick={handleShare}
                        className=' cursor-pointer'
                    >
                        <Share2 className='w-6 h-6 text-white hover:text-gray-800 transition-colors' />
                    </button>
                    <button
                        onClick={() => handleWishlistToggle(product)}
                        disabled={WishlistLoading}
                        className='transition-colors disabled:opacity-50 cursor-pointer'
                    >
                        {WishlistLoading ? (
                            <Loader2 className='w-4 h-4 animate-spin' />
                        ) : (
                            <Heart
                                // size={24}
                                className={`transition-colors ${
                                    wishlist
                                        ? 'fill-red-500 text-red-500'
                                        : 'text-white hover:text-red-500'
                                }`}
                            />
                        )}
                    </button>
                </div>

                {/* Product Image */}
                <div className='w-full aspect-square px-2'>
                    {product.visuals && product.visuals.length > 0 ? (
                        <>
                            <div
                                onTouchMoveCapture={(e: React.TouchEvent) => {
                                    const tx = e.touches[0].clientX;
                                    const ty = e.touches[0].clientY;
                                    if (state.horizontal === null) {
                                        e.stopPropagation();
                                        if (
                                            state.x === null &&
                                            state.y === null
                                        ) {
                                            state.x = tx;
                                            state.y = ty;
                                        } else {
                                            if (
                                                (state.x != tx &&
                                                    state.y != ty &&
                                                    Math.abs(state.x! - tx) >
                                                        Math.abs(
                                                            state.y! - ty
                                                        )) ||
                                                (state.x != tx && state.y == ty)
                                            ) {
                                                state.horizontal = true;
                                            } else if (
                                                (state.x != tx &&
                                                    state.y != ty &&
                                                    Math.abs(state.x! - tx) <
                                                        Math.abs(
                                                            state.y! - ty
                                                        )) ||
                                                (state.x == tx && state.y != ty)
                                            ) {
                                                state.horizontal = false;
                                            }
                                        }
                                    } else {
                                        if (!state.horizontal) {
                                            e.stopPropagation();
                                        }
                                    }
                                }}
                                onTouchEndCapture={(e: React.TouchEvent) => {
                                    state.x = null;
                                    state.y = null;
                                    state.horizontal = null;
                                }}
                            >
                                <Carousel
                                    axis='horizontal'
                                    showStatus={false}
                                    showThumbs={false}
                                    dynamicHeight={true}
                                    infiniteLoop={true}
                                    renderIndicator={(ch, isSelected, i, l) => {
                                        return (
                                            <li
                                                aria-label={l}
                                                value={i}
                                                onClick={ch}
                                                className={`rounded-4xl mx-[3px] h-[6px] inline-block drop-shadow-black drop-shadow-2xl bg-white transition-all ${
                                                    isSelected
                                                        ? ' w-[22px]'
                                                        : ' w-[8px]'
                                                }`}
                                            ></li>
                                        );
                                    }}
                                >
                                    {product.visuals.map((visual, index) => (
                                        <img
                                            key={index}
                                            src={visual.dataURL}
                                            alt={product.name}
                                            className='w-full rounded-2xl'
                                        />
                                    ))}
                                </Carousel>
                            </div>
                        </>
                    ) : (
                        <div className='w-full h-full flex items-center justify-center text-gray-400'>
                            No image available
                        </div>
                    )}
                </div>

                {/* Rating Badge */}
                {/* <div className='absolute bottom-3 right-3 flex items-center bg-white text-black px-3 rounded-lg'>
                    <div className='px-2 py-1 rounded text-sm font-bold flex items-center'>
                        {rating}
                        <div className='flex border-l-1 pl-1 ml-1'>
                            {Array.from(
                                { length: Math.floor(rating) },
                                (_, i) => (
                                    <svg
                                        key={i}
                                        className='w-3 h-3 ml-1'
                                        fill='#FFF100'
                                        viewBox='0 0 20 20'
                                    >
                                        <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
                                    </svg>
                                )
                            )}
                            {Array.from(
                                { length: 5 - Math.floor(rating) },
                                (_, i) => (
                                    <svg
                                        key={i}
                                        className='w-3 h-3 ml-1'
                                        fill='grey'
                                        viewBox='0 0 20 20'
                                    >
                                        <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
                                    </svg>
                                )
                            )}
                        </div>
                    </div>
                    <span className=' text-sm ml-2 drop-shadow'>
                        {(reviews / 1000).toFixed(1)}k
                    </span>
                </div> */}
            </div>

            {/* Product Info */}
            <div className='px-4 py-2'>
                {/* Rating */}

                {/* Brand */}
                <div className='text-[16px] text-gray-600 font-bold '>
                    {product.brand.displayName}
                </div>

                {/* Product Name */}
                <h1 className='text-lg font-semibold  '>{product.name}</h1>

                {/* Price */}
                <div className='flex items-baseline mb -1'>
                    {((product.mrp - product.sellingPrice) / product.mrp) *
                        100 >
                    0 ? (
                        <>
                            <span className='text-xl font-bold  mr-2'>
                                ₹{product.sellingPrice || product.mrp}
                            </span>
                            <span className='text-sm text-gray-500 line-through mr-2'>
                                MRP ₹{product.mrp}
                            </span>
                            {discountPercentage > 0 && (
                                <span
                                    className='text-black px-3 py-1 rounded  text-sm font-bold'
                                    style={{
                                        backgroundImage:
                                            'url("/Rectangle.svg")',
                                        backgroundSize: 'cover',
                                    }}
                                >
                                    <span className='ml-2'>
                                        {discountPercentage}% OFF
                                    </span>
                                </span>
                            )}
                        </>
                    ) : (
                        <>
                            <span className='text-xl font-bold  mr-2'>
                                ₹{product.sellingPrice || product.mrp}
                            </span>
                        </>
                    )}
                </div>
                <div className='font-semibold mt-1 text-sm text-gray-500 mb-4'>
                    (Inclusive of all Taxes)
                </div>

                {/* Delivery Info */}
                <div className='w-full btn-bg text-black px-3 py-3 rounded-md mb-4 font-semibold flex items-center justify-center'>
                    <img
                        className='w-[30px] mr-3'
                        src='/icons/delivery.png'
                        alt=''
                    />
                    Get it delivered within 60min
                </div>

                {/* Color Selection */}
                <div className='mb-4'>
                    <div className='flex items-center justify-between mb-3'>
                        <span className='font-semibold '>
                            Color: {selectedColor}
                        </span>
                    </div>
                    <div className='flex items-center space-x-3'>
                        {availableColors.map((color, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    setSelectedColor(color.name);
                                    router.push(`/product/${color.id}`); // or however your route is structured
                                }}
                                className={`w-8 h-8 rounded-full border-2 ${
                                    productCode === color.id
                                        ? ''
                                        : 'border-gray-300'
                                }`}
                                style={{
                                    backgroundColor: color.value as string,
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Size Selection */}
                <div className='mb-4'>
                    <div className='flex items-center justify-between mb-3'>
                        <span className='font-semibold '>
                            Size: {selectedSize}
                        </span>
                        <button className=' underline-offset-2 underline '>
                            Size Chart
                        </button>
                    </div>
                    <div className='flex items-center space-x-3'>
                        {product.inventory.map((item) => (
                            <button
                                key={item.size}
                                onClick={() => setSelectedSize(item.size)}
                                className={`px-4 py-2 border rounded-lg font-semibold ${
                                    selectedSize === item.size
                                        ? ' bg-amber-300/5 border-[#fff100] '
                                        : ' border-gray-300'
                                } ${
                                    item.availableStock === 0
                                        ? 'opacity-50 cursor-not-allowed line-through'
                                        : ''
                                }`}
                                disabled={item.availableStock === 0}
                            >
                                {item.size}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className='grid grid-cols-3 bg-[#1E1E1E] rounded-2xl py-2 gap-3 mb-4'>
                    <button className='flex flex-col items-center justify-center py-3 rounded-lg'>
                        <Box className='md:w-[2.3rem] md:h-[2.3rem] xs:w-[2rem] xs:h-[2rem] h-[1.8rem] w-[1.8rem]' />
                        <span className='md:font-semibold xs:text-sm text-xs mt-2'>
                            7 Day Return
                        </span>
                    </button>
                    <button className='flex flex-col items-center justify-center py-3  rounded-lg'>
                        <Shield className='md:w-[2.3rem] md:h-[2.3rem] xs:w-[2rem] xs:h-[2rem] h-[1.8rem] w-[1.8rem]' />
                        <span className='md:font-semibold xs:text-sm text-xs mt-2 text-nowrap'>
                            Genuine Product
                        </span>
                    </button>
                    <button className='flex flex-col items-center justify-center py-3  rounded-lg'>
                        <ShoppingCart className='md:w-[2.3rem] md:h-[2.3rem] xs:w-[2rem] xs:h-[2rem] h-[1.8rem] w-[1.8rem]' />
                        <span className='md:font-semibold xs:text-sm text-xs mt-2'>
                            Try and Buy
                        </span>
                    </button>
                </div>

                {/* Store Info */}
                <div
                    onClick={() =>
                        router.push(
                            `/search?brand=${product.brand.displayName}`
                        )
                    }
                    className='border bg-white rounded-lg p-4 flex items-center justify-between mb-4 cursor-pointer'
                >
                    <div className='flex items-center space-x-3'>
                        <div className='w-12 h-12  rounded-xl flex items-center justify-center'>
                            <img
                                className='rounded-xl'
                                src={product.brand.logoUrl}
                                alt={product.brand.fullName}
                            />
                        </div>
                        <div>
                            <div className='font-bold  text-black'>
                                {product.brand.displayName}
                            </div>
                            <div className='text-sm text-black'>
                                Explore more products
                            </div>
                        </div>
                    </div>
                    <ChevronRight className='w-6 h-6 text-black' />
                </div>

                {/* Product Details */}
                <div className='mb-4 bg-[#1E1E1E] rounded-2xl p-4'>
                    <h2 className='text-[1rem] xs:text-lg font-semibold mb-3 underline underline-offset-4 '>
                        Product Details
                    </h2>
                    <ul className='space-y-2 ml-4 text-[0.9rem] xs:text-[1rem]'>
                        <li className='flex items-start'>
                            <span className='w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0'></span>
                            <span className=''>{product.fit}</span>
                        </li>
                        <li className='flex items-start'>
                            <span className='w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0'></span>
                            <span className=''>
                                Package contains: 1{' '}
                                {product.category.toLowerCase()}
                            </span>
                        </li>
                        <li className='flex items-start'>
                            <span className='w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0'></span>
                            <span className=''>Machine wash</span>
                        </li>
                        <li className='flex items-start'>
                            <span className='w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0'></span>
                            <span className=''>100% {product.material}</span>
                        </li>
                        <li className='flex items-start'>
                            <span className='w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0'></span>
                            <span className=''>
                                Product Code: {product.code}
                            </span>
                        </li>
                    </ul>
                </div>

                {/* Description */}
                <div className='bg-[#1E1E1E] rounded-2xl p-4 pt-4 mb-4 '>
                    <h3 className='text-[1rem] xs:text-lg font-semibold underline underline-offset-4 mb-3 '>
                        DESCRIPTION
                    </h3>
                    <div
                        ref={contentRef}
                        style={{
                            maxHeight: isExpanded
                                ? `${
                                      contentRef.current
                                          ? contentRef.current.scrollHeight
                                          : 'none'
                                  }px`
                                : '50px',
                        }}
                        className='transition-max-height duration-700 ease-in-out overflow-hidden text-[0.9rem] xs:text-[1rem]'
                    >
                        <p>{product.description}</p>
                        <ul className='space-y-1'>
                            <li>• Marketed By: {product.brand.fullName}</li>
                            <li>• {product.brand.officeAddress}</li>
                            <li>• {product.brand.storeAddress}</li>
                            <li>• For any help Mail us at help@kandid.me</li>
                        </ul>
                    </div>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className='mt-2 text-[#fff100] transition-colors flex items-center gap-2 '
                    >
                        {isExpanded ? 'Show Less' : 'See More'}
                        <svg
                            className={`w-4 h-4 transform transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                            }`}
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2}
                                d='M19 9l-7 7-7-7'
                            />
                        </svg>
                    </button>
                </div>
            </div>

            <div className=' pb-24 '>
                <SimilarProducts />
                {/* <Usp /> */}
            </div>
            <SwipeSlider
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
            />

            {/* Sticky Bottom Slider */}
        </div>
    );
}
