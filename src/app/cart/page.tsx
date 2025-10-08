'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Home, Trash2, ChevronDown, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import SwipeCheckoutSlider from './components/SwipeCheckoutSlider';
import { getCookie, setCookie } from 'cookies-next';
import { CartProduct, CustomerAddress } from '@/types/models';

export default function CartPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [cartItems, setCartItems] = useState<CartProduct[]>([]);
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
        null
    );
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const setAddress = (id: string) => {
        setCookie('address_id', id);
    };
    const [deliveryOption, setDeliveryOption] = useState<
        'REGULAR' | 'TRY_AND_BUY'
    >('REGULAR');
    const [promoCode, setPromoCode] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());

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
            fetchCartItems();
            fetchAddresses();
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

    const fetchCartItems = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${backendUrl}/cart`, {
                headers: { Authorization: `${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setCartItems(Array.isArray(data) ? data : []);
            } else if (response.status === 404) {
                setCartItems([]);
            } else {
                toast.error('Failed to load cart');
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
            toast.error('Failed to load cart');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAddresses = async () => {
        try {
            const response = await fetch(`${backendUrl}/address`, {
                headers: { Authorization: `${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setAddresses(Array.isArray(data) ? data : []);
                if (data.length > 0) {
                    const savedAddressId = getCookie('address_id');
                    if (savedAddressId) {
                        const addressId = Number(savedAddressId);
                        if (addressId) {
                            setSelectedAddressId(addressId);
                        } else {
                            setSelectedAddressId(data[0].id);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching addresses:', error);
        }
    };

    const handleQuantityChange = async (
        item: CartProduct,
        newQuantity: number
    ) => {
        if (newQuantity < 1) return;

        setUpdatingItems((prev) => new Set(prev).add(item.sku));

        try {
            const updatedItem = { ...item, quantity: newQuantity };

            const response = await fetch(`${backendUrl}/cart/edit`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `${token}`,
                },
                body: JSON.stringify(updatedItem),
            });

            if (response.ok) {
                setCartItems((prev) =>
                    prev.map((cartItem) =>
                        cartItem.sku === item.sku
                            ? { ...cartItem, quantity: newQuantity }
                            : cartItem
                    )
                );
                toast.success('Quantity updated');
            } else {
                toast.error('Failed to update quantity');
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            toast.error('Failed to update quantity');
        } finally {
            setUpdatingItems((prev) => {
                const newSet = new Set(prev);
                newSet.delete(item.sku);
                return newSet;
            });
        }
    };

    const handleRemoveItem = async (item: CartProduct) => {
        setUpdatingItems((prev) => new Set(prev).add(item.sku));

        try {
            const response = await fetch(`${backendUrl}/cart/remove`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `${token}`,
                },
                body: JSON.stringify(item),
            });

            if (response.ok) {
                setCartItems((prev) =>
                    prev.filter((cartItem) => cartItem.sku !== item.sku)
                );
                response.json().then((data) => {
                    setCookie('cart_item_count', data.length.toString());
                });
                toast.success('Item removed from cart');
            } else {
                toast.error('Failed to remove item');
            }
        } catch (error) {
            console.error('Error removing item:', error);
            toast.error('Failed to remove item');
        } finally {
            setUpdatingItems((prev) => {
                const newSet = new Set(prev);
                newSet.delete(item.sku);
                return newSet;
            });
        }
    };
    const hadleSizeChange = async (item: CartProduct, newSize: string) => {
        newSize = newSize.split(': ')[1];
        newSize = item.sku
            .substring(0, item.sku.lastIndexOf('-'))
            .concat(`-` + newSize);
        console.log(newSize);
        setUpdatingItems((prev) => new Set(prev).add(item.sku));
        try {
            const updatedItem = { ...item, sku: newSize };
            const response = await fetch(`${backendUrl}/cart/edit`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `${token}`,
                },
                body: JSON.stringify(updatedItem),
            });

            if (response.ok) {
                setCartItems((prev) =>
                    prev.map((cartItem) =>
                        cartItem.sku === item.sku
                            ? { ...cartItem, sku: newSize }
                            : cartItem
                    )
                );
                toast.success('Quantity updated');
            } else {
                toast.error('Failed to update quantity');
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            toast.error('Failed to update quantity');
        } finally {
            setUpdatingItems((prev) => {
                const newSet = new Set(prev);
                newSet.delete(item.sku);
                return newSet;
            });
        }
    };
    const handleCheckout = async () => {
        if (!selectedAddressId) {
            toast.error('Please select a delivery address');
            return;
        }

        const selectedAddress = addresses.find(
            (addr) => addr.id === selectedAddressId
        );
        if (!selectedAddress) {
            toast.error('Selected address not found');
            return;
        }

        // Navigate to appropriate checkout page
        setCookie('cart_item_count', '0');
        if (deliveryOption === 'TRY_AND_BUY') {
            router.push('/cart/checkout?type=TRY_AND_BUY');
        } else {
            router.push('/cart/checkout?type=REGULAR');
        }
    };

    const handleAddAddress = () => {
        router.push('/address/add');
    };

    // Calculate totals
    const subtotal = cartItems.reduce(
        (sum, item) => sum + item.sellingPrice * item.quantity,
        0
    );
    const originalTotal = cartItems.reduce(
        (sum, item) => sum + item.mrp * item.quantity,
        0
    );
    const savings = originalTotal - subtotal;
    const deliveryCharges = deliveryOption === 'REGULAR' ? 30 : 0;
    const handling = 9.99;
    const tax = Math.round(subtotal * 0.18 * 100) / 100; // 18% tax
    const beforeTaxSubTotal = subtotal - tax;
    const total = subtotal + deliveryCharges;
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    if (isLoading) {
        return (
            <div className='flex items-center justify-center h-screen text-white '>
                <Loader2 className='w-8 h-8 animate-spin mr-2' />
                Loading cart...
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className='min-h-screen  text-white flex flex-col items-center justify-center px-4'>
                <div className='text-center'>
                    <div className='w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4 mx-auto'>
                        <Home className='w-10 h-10 text-gray-600' />
                    </div>
                    <h2 className='text-xl font-semibold mb-2'>
                        Your cart is empty
                    </h2>
                    <p className='text-gray-400 mb-6'>
                        Add some items to get started
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className='btn-bg text-black px-6 py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors'
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen pt-[60px] text-white pb-24'>
            <div className='px-4 py-3 relative'>
                {/* Address Selection */}

                <div
                    className={`flex items-center mb-6 bg-[#1E1E1E] px-4 ${
                        isDropdownOpen ? 'rounded-t-xl' : 'rounded-xl'
                    } py-4 transition-all duration-300 ease-in-out`}
                >
                    <div className='flex items-center w-fit space-x-2 border-r-2 pr-2'>
                        <span className='text-white text-md'>Address</span>
                    </div>
                    <div className='grid grid-cols-1 justify-between items-center'>
                        <div className='address-dropdown w-full'>
                            {addresses.length > 0 ? (
                                <>
                                    <button
                                        onClick={() =>
                                            setIsDropdownOpen(!isDropdownOpen)
                                        }
                                        className='w-full pl-2 flex items-center text-left bg-transparent border-none outline-none cursor-pointer'
                                    >
                                        <span className='text-white'>
                                            {addresses.find(
                                                (addr) =>
                                                    addr.id ===
                                                    selectedAddressId
                                            )?.nickname || 'Home'}
                                        </span>
                                        <span className='text-gray-500 truncate'>
                                            {' - '}
                                            {
                                                addresses.find(
                                                    (addr) =>
                                                        addr.id ===
                                                        selectedAddressId
                                                )?.line1
                                            }
                                        </span>
                                        <ChevronDown className='min-w-4 min-h-4 text-gray-500 mx-1' />
                                    </button>
                                    {/* DropDown */}
                                    <div
                                        className='absolute top-[70px] left-4 right-4 bg-[#171717] border border-gray-600 rounded-b-xl shadow-lg z-50 min-w-[250px] max-w-[430px]'
                                        style={{
                                            opacity: isDropdownOpen ? 1 : 0,
                                            transition: 'all 0.1s ease-in-out',
                                            display: isDropdownOpen
                                                ? 'block'
                                                : 'none',
                                        }}
                                    >
                                        {addresses.map((address) => (
                                            <button
                                                key={address.id}
                                                onClick={() => {
                                                    setSelectedAddressId(
                                                        address.id!
                                                    );
                                                    setAddress(
                                                        address.id!.toString()
                                                    );
                                                    setIsDropdownOpen(false);
                                                }}
                                                className='w-full text-left px-3 py-2 hover:bg-gray-800 focus:bg-gray-800 outline-none'
                                            >
                                                <span className='text-white'>
                                                    {address.nickname}
                                                </span>
                                                <span className='text-gray-500 text-wrap break-words max-w-2xs'>
                                                    {' '}
                                                    - {address.line1} ,{' '}
                                                    {address.city}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={handleAddAddress}
                                        className='text-gray-500 hover:text-white md:text-base xs:text-sm text-[13px] px-2.5 cursor-pointer'
                                    >
                                        Please Add A Delivery Address
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={handleAddAddress}
                        className='text-green-400 font-semibold cursor-pointer'
                    >
                        ADD
                    </button>
                </div>

                {/* Total Items */}
                <div className='border border-gray-600 rounded-lg p-3 mb-6'>
                    <h2 className='text-white font-medium text-center'>
                        Total Items ({totalItems})
                    </h2>
                </div>

                {/* Cart Items */}
                <div className='space-y-3 mb-6'>
                    {cartItems.map((item: CartProduct) => {
                        const isUpdating = updatingItems.has(item.sku);
                        return (
                            <div
                                key={item.sku}
                                className='flex items-start space-x-3 w-full relative '
                            >
                                {isUpdating && (
                                    <div className='absolute inset-0  bg-opacity-50 flex items-center justify-center z-10 rounded-lg'>
                                        <Loader2 className='w-6 h-6 animate-spin text-white' />
                                    </div>
                                )}

                                <img
                                    src={
                                        item.visuals[0]?.dataURL ||
                                        '/placeholder.svg?height=80&width=80'
                                    }
                                    alt={item.name}
                                    className={`max-w-[100px] rounded-lg object-cover max-h-[150px] cursor-pointer `}
                                    onClick={() => {
                                        router.push(
                                            `/product/${item.productCode}`
                                        );
                                    }}
                                />
                                {/* <div className={`max-w-[100px] max-h-[150px] bg-white relative z-30`}/> */}
                                <div
                                    className={`max-w-[100px] max-h-[150px] bg-white cursor-pointer absolute z-30 rounded-lg opacity-${
                                        item.availableStock != 0 ? 50 : 0
                                    }`}
                                ></div>
                                <div className='w-full'>
                                    <div className='flex items-start justify-between'>
                                        <div className='flex-1'>
                                            <p
                                                className={`text-sm text-gray-400 mb-1 opacity-${
                                                    item.availableStock != 0
                                                        ? 100
                                                        : 50
                                                } `}
                                            >
                                                {item.brand}
                                            </p>
                                            <p
                                                className={`text-white font-medium mb-${
                                                    item.availableStock != 0
                                                        ? 3
                                                        : 0
                                                } opacity-${
                                                    item.availableStock != 0
                                                        ? 100
                                                        : 50
                                                }`}
                                            >
                                                {item.name}
                                            </p>
                                            {/* <p className='text-xs text-gray-500 mb-3'>
                                                {item.description}
                                            </p> */}

                                            {/* Quantity Selector */}
                                            {item.availableStock != 0 ? (
                                                <>
                                                    <div className='flex gap-5'>
                                                        <div className='flex items-center space-x-4 mb-3 '>
                                                            <div className='relative'>
                                                                <select
                                                                    value={
                                                                        item.quantity
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        handleQuantityChange(
                                                                            item,
                                                                            Number.parseInt(
                                                                                e
                                                                                    .target
                                                                                    .value
                                                                            )
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        isUpdating
                                                                    }
                                                                    className='appearance-none cursor-pointer bg-gray-800 border border-gray-600 rounded xs:px-3 px-2 py-1 text-white text-xs xs:pr-8 pr-5 focus:outline-none focus:border-gray-500 disabled:opacity-50 xs:text-sm'
                                                                >
                                                                    {[
                                                                        1, 2, 3,
                                                                        4, 5, 6,
                                                                        7, 8, 9,
                                                                        10,
                                                                    ]
                                                                        .filter(
                                                                            (
                                                                                q
                                                                            ) =>
                                                                                q <=
                                                                                item.availableStock
                                                                        )
                                                                        .map(
                                                                            (
                                                                                qty
                                                                            ) => (
                                                                                <option
                                                                                    key={
                                                                                        qty
                                                                                    }
                                                                                    value={
                                                                                        qty
                                                                                    }
                                                                                >
                                                                                    Qty:{' '}
                                                                                    {
                                                                                        qty
                                                                                    }
                                                                                </option>
                                                                            )
                                                                        )}
                                                                </select>
                                                                <ChevronDown className='absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
                                                            </div>
                                                        </div>
                                                        <div className='flex items-center space-x-4 mb-3'>
                                                            <div className='relative'>
                                                                <select
                                                                    value={`Size: ${
                                                                        item.sku.split(
                                                                            '-'
                                                                        )[
                                                                            item.sku.split(
                                                                                '-'
                                                                            )
                                                                                .length -
                                                                                1
                                                                        ]
                                                                    }`}
                                                                    onChange={(
                                                                        e
                                                                    ) => {
                                                                        console.log(
                                                                            e
                                                                                .target
                                                                                .value
                                                                        );
                                                                        hadleSizeChange(
                                                                            item,
                                                                            e
                                                                                .target
                                                                                .value
                                                                        );
                                                                    }}
                                                                    disabled={
                                                                        isUpdating
                                                                    }
                                                                    className='appearance-none cursor-pointer bg-gray-800 border border-gray-600 rounded xs:px-3 px-2 py-1 text-white text-xs xs:pr-8 pr-5 focus:outline-none focus:border-gray-500 disabled:opacity-50 xs:text-sm'
                                                                >
                                                                    {item.similarSizes.map(
                                                                        (
                                                                            qty,
                                                                            index
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    index
                                                                                }
                                                                            >
                                                                                Size:
                                                                                {` `}
                                                                                {
                                                                                    qty.sku.split(
                                                                                        '-'
                                                                                    )[
                                                                                        qty.sku.split(
                                                                                            '-'
                                                                                        )
                                                                                            .length -
                                                                                            1
                                                                                    ]
                                                                                }
                                                                            </option>
                                                                        )
                                                                    )}
                                                                </select>
                                                                <ChevronDown className='absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <h1 className='text-red-700 text-lg font-bold'>
                                                        Out of Stock
                                                    </h1>
                                                </>
                                            )}

                                            {/* Price */}
                                            <div className='flex items-center space-x-2'>
                                                <span className='text-sm text-gray-400 line-through'>
                                                    ₹{item.mrp}
                                                </span>
                                                <span
                                                    className={`text-white font-bold text-lg opacity-${
                                                        item.availableStock != 0
                                                            ? 100
                                                            : 60
                                                    }`}
                                                >
                                                    ₹{item.sellingPrice}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Delete Button */}
                                        <button
                                            onClick={() =>
                                                handleRemoveItem(item)
                                            }
                                            disabled={isUpdating}
                                            className='text-gray-400 hover:text-red-400 p-1 disabled:opacity-50 cursor-pointer'
                                        >
                                            <Trash2 className='w-5 h-5' />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Promo Code */}
                <div className='w-full h-[1px] rounded-full bg-white/60 mb-6'></div>
                {/* <div className='mb-6'>
                    <h3 className='text-white font-medium mb-3'>Promo code</h3>
                    <div className='flex items-center space-x-3'>
                        <input
                            type='text'
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            placeholder='Enter code'
                            className='flex-1 px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-gray-500'
                        />
                        <button className='bg-green-500 text-white px-6 py-3 rounded-lg font-medium cursor-pointer'>
                            Apply
                        </button>
                    </div>
                </div> */}

                {/* Delivery Options */}
                <div className='mb-6'>
                    <h3 className='text-white font-medium mb-4'>
                        Delivery Options
                    </h3>
                    {/* Standard Delivery */}
                    <div className='mb-4'>
                        <label className='flex items-start cursor-pointer'>
                            <input
                                type='radio'
                                name='delivery'
                                value='REGULAR'
                                checked={deliveryOption === 'REGULAR'}
                                onChange={(e) => setDeliveryOption('REGULAR')}
                                className='hidden'
                            />
                            <div
                                className={`w-5 h-5 rounded-full border-2 mr-3 mt-1 flex items-center justify-center `}
                            >
                                {deliveryOption === 'REGULAR' && (
                                    <div
                                        className={`w-[10px] h-[10px] rounded-full  ${
                                            deliveryOption === 'REGULAR'
                                                ? 'border-white bg-white'
                                                : 'border-gray-400'
                                        }`}
                                    />
                                )}
                            </div>
                            <div className='flex-1'>
                                <div className='flex items-center justify-between mb-2'>
                                    <span className='text-white font-medium'>
                                        Standard Delivery
                                    </span>
                                    <span className='text-green-400 text-sm font-medium'>
                                        +₹30
                                    </span>
                                </div>
                                <ul className='text-sm text-gray-400 space-y-1'>
                                    <li>• Delivery within 3-5 business days</li>
                                    <li>
                                        • Exchange/returns allowed up to 7 days
                                    </li>
                                </ul>
                            </div>
                        </label>
                    </div>

                    {/* Try & Buy */}
                    <div className='mb-4'>
                        <label className='flex items-start cursor-pointer'>
                            <input
                                type='radio'
                                name='delivery'
                                value='tryandbuy'
                                checked={deliveryOption === 'TRY_AND_BUY'}
                                onChange={(e) =>
                                    setDeliveryOption('TRY_AND_BUY')
                                }
                                className='hidden'
                            />
                            <div
                                className={`w-5 h-5 rounded-full border-2 mr-3 mt-1 flex items-center justify-center `}
                            >
                                {deliveryOption === 'TRY_AND_BUY' && (
                                    <div
                                        className={`w-[10px] h-[10px] rounded-full  ${
                                            deliveryOption === 'TRY_AND_BUY'
                                                ? 'border-white bg-white'
                                                : 'border-gray-400'
                                        }`}
                                    />
                                )}
                            </div>
                            <div className='flex-1'>
                                <div className='flex items-center justify-between mb-2'>
                                    <span className='text-white font-medium'>
                                        Try & Buy
                                    </span>
                                    <span className='text-green-400 text-sm font-medium'>
                                        FREE
                                    </span>
                                </div>
                                <ul className='text-sm text-gray-400 space-y-1'>
                                    <li>• Try before you buy</li>
                                    <li>• Available in select cities</li>
                                    <li>• Pay only for what you keep</li>
                                </ul>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Address Display */}
                {/* {selectedAddress && (
          <div className="mb-6 p-4 bg-gray-800 rounded-lg">
            <div className="flex items-start space-x-3">
              <Home className="w-5 h-5 text-yellow-400 mt-1" />
              <div className="flex-1">
                <p className="text-white font-medium mb-1">
                  {selectedAddress.nickname} Address
                </p>
                <p className="text-sm text-gray-400">
                  {selectedAddress.line1},{" "}
                  {selectedAddress.line2 && `${selectedAddress.line2}, `}
                  {selectedAddress.city}, {selectedAddress.state} -{" "}
                  {selectedAddress.postalCode}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Phone: {selectedAddress.phone}
                </p>
              </div>
            </div>
          </div>
        )} */}

                {/* Savings */}
                <div className='mb-6'>
                    <p className='text-green-400 font-medium'>
                        Your Total savings: ₹{savings.toFixed(2)}
                    </p>
                </div>

                {/* Order Summary */}
                <div>
                    <h3 className='text-white font-medium mb-4'>
                        Order Summary
                    </h3>
                    <div className='space-y-3'>
                        <div className='flex justify-between text-gray-300'>
                            <span>Subtotal</span>
                            <span>₹{beforeTaxSubTotal.toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between text-gray-300'>
                            <span>Delivery Charges</span>
                            <span>₹{deliveryCharges.toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between text-gray-300'>
                            <span>Handling</span>
                            <div>
                                <span className='line-through'>
                                    ₹{handling.toFixed(2)}
                                </span>{' '}
                                <span className='text-green-400'>FREE</span>
                            </div>
                        </div>
                        <div className='flex justify-between text-gray-300'>
                            <span>Tax</span>
                            <span>₹{tax.toFixed(2)}</span>
                        </div>
                        <div className='border-t border-gray-700 pt-3'>
                            <div className='flex justify-between text-white font-semibold text-lg'>
                                <span>Total</span>
                                <span>₹{total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Swipe to Checkout */}
            <SwipeCheckoutSlider
                onCheckout={handleCheckout}
                amt={total}
            />
        </div>
    );
}
