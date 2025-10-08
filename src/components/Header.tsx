'use client';

import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import fav from '../assests/favourite.svg';
import cart from '../assests/cart.svg';
import flash from '@/assests/flash.svg';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Search, ChevronDown } from 'lucide-react';
import { getCookie, setCookie } from 'cookies-next';
import type { RootState } from '@/store/store';
import { CartProduct, CustomerAddress } from '@/types/models';
import Link from 'next/link';

export default function Header() {
    // TODO: add cookie handling for when fetching addresses

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const pathname = usePathname();
    const router = useRouter();
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
    const [cartCount, setCartCount] = useState(0);
    const setAddress = (id: string) => {
        setCookie('address_id', id);
    };

    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
        null
    );
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            setAddresses([]);
            setSelectedAddressId(null);
            setCookie('address_id', '');
        } else if (isInitialized && isAuthenticated && token) {
            fetchAddresses();
            handleCartitemCount();
        }
        const handleCookieChange = (event: CookieChangeEvent) => {
            if (event.changed[0]?.name === 'address_id') {
                const newAddressId = event.changed[0].value;
                setSelectedAddressId(Number(newAddressId));
                fetchAddresses();
            }
            if (event.changed[0]?.name === 'cart_item_count') {
                handleCartitemCount(Number(event.changed[0].value));
            }
            if (event.deleted[0]?.name === 'address_id') {
                setSelectedAddressId(null);
                fetchAddresses();
            }
        };
        window.cookieStore.addEventListener('change', handleCookieChange);
        return () => {
            window.cookieStore.removeEventListener(
                'change',
                handleCookieChange
            );
        };
    }, [isInitialized, isAuthenticated, token, router]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.address-dropdown')) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (!isInitialized) {
        return (
            <div className='flex items-center justify-center h-screen text-white '>
                <Loader2 className='w-6 h-6 animate-spin mr-2' />
                Initializing...
            </div>
        );
    }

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
                        setSelectedAddressId(Number(savedAddressId));
                    } else {
                        setSelectedAddressId(data[0].id);
                        setCookie('address_id', data[0].id.toString());
                    }
                }
            }

            if (response.status === 404) {
                setAddresses([]);
            }
        } catch (error) {}
    };

    const handleCartitemCount = async (n?: number) => {
        if (n !== null && n !== undefined) {
            setCartCount(n);
            return;
        }
        if (!isAuthenticated || !token) return;
        try {
            const response = await fetch(`${backendUrl}/cart`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data: CartProduct[] = await response.json();
                setCartCount(data.length);
            }
            if (response.status === 404) {
                throw new Error('Cart is empty');
                setCartCount(0);
            }
        } catch (error) {}
    };

    const handleBack = () => {
        router.back();
    };

    const handleWishlit = () => {
        router.push('/wishlist');
    };

    const handleCartClick = () => {
        router.push('/cart');
    };
    return (
        <>
            <nav className='flex justify-between z-[70] fixed w-full max-w-[430px] md:h-[60px] h-[55px] items-center bg-[#171717] px-3 py-3 rounded-b-md left-1/2 -translate-x-1/2'>
                <div className={`${pathname === '/' ? 'hidden ' : 'block'}`}>
                    <button
                        onClick={handleBack}
                        className='text-white p-1 -ml-1 mr-3 cursor-pointer'
                    >
                        <ArrowLeft className='w-6 h-6' />
                    </button>
                </div>

                <div
                    className={`${
                        pathname === '/' ? 'flex flex-col' : 'hidden'
                    } w-[calc(100%-80px)]`}
                >
                    <div className='flex items-center'>
                        <span className='y-text md:text-base text-sm font-inter flex items-center'>
                            Delivery In{' '}
                            <img
                                className='inline w-5'
                                src={flash.src}
                                alt=''
                            />
                        </span>{' '}
                        <span className='md:text-xl text-white leading-none text-lg font-noto-sans'>
                            60 mins
                        </span>
                    </div>
                    {addresses.length > 0 ? (
                        <>
                            <div className='address-dropdown'>
                                <button
                                    onClick={() =>
                                        setIsDropdownOpen(!isDropdownOpen)
                                    }
                                    className='w-full flex items-center text-left bg-transparent border-none outline-none cursor-pointer md:mb-0 mb-1'
                                >
                                    <span className='flex w-[90%] max-w-[300px]'>
                                        <span className='text-white md:text-base text-sm'>
                                            {addresses.find(
                                                (addr) =>
                                                    addr.id ===
                                                    selectedAddressId
                                            )?.nickname || 'Home'}
                                        </span>
                                        <span className='text-gray-500 md:text-base text-sm truncate'>
                                            {' - '}
                                            {
                                                addresses.find(
                                                    (addr) =>
                                                        addr.id ===
                                                        selectedAddressId
                                                )?.line1
                                            }
                                        </span>
                                    </span>
                                    <ChevronDown className='w-4 h-4 ml-1 text-gray-500' />
                                </button>
                                {isDropdownOpen && (
                                    <div className='absolute top-full left-0 bg-[#171717] border border-gray-600 rounded-md shadow-lg z-50 min-w-[250px] max-w-[430px]'>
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
                                                <span className='text-white md:text-base text-sm'>
                                                    {address.nickname}
                                                </span>
                                                <span className='text-gray-500 text-wrap break-words max-w-2xs md:text-base text-sm'>
                                                    {' '}
                                                    - {address.line1} ,{' '}
                                                    {address.city}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            {isAuthenticated && token ? (
                                <>
                                    <Link
                                        href='/address/add'
                                        className='md:text-base text-sm'
                                    >
                                        Click here to{' '}
                                        <span className='y-text'>
                                            add address
                                        </span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link href='/auth/login'>
                                        Click here to{' '}
                                        <span className='y-text'>
                                            signup/login
                                        </span>
                                    </Link>
                                </>
                            )}
                        </>
                    )}
                </div>

                {/* Icons */}
                <div className='flex gap-x-4'>
                    <img
                        onClick={handleWishlit}
                        src={fav.src}
                        alt='favourite'
                        className='md:w-7 md:h-7 w-6 h-6 cursor-pointer'
                    />
                    <div className='relative cursor-pointer z-0'>
                        {cartCount > 0 && (
                            <span className=' absolute -top-1.5 -left-0.5 z-10 bg-[#E04F5F] text-white text-[14px] font-semibold rounded-full h-4 w-4 flex justify-center items-center'>
                                {cartCount}
                            </span>
                        )}
                        <img
                            onClick={handleCartClick}
                            src={cart.src}
                            alt='cart'
                            className='md:min-w-7 md:min-h-7 min-h-6 min-w-6 cursor-pointer'
                        />
                    </div>
                </div>
            </nav>
        </>
    );
}
