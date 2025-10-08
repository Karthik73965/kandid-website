'use client';

import {
    User,
    Map,
    HelpCircle,
    Phone,
    ShoppingBag,
    ExternalLink,
    ChevronRight,
    LogOut,
} from 'lucide-react';
import MenuItem from './MenuItem';
import Header from '@/components/Header';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/hooks/hooks';
import { logout } from '@/store/slices/authSlice';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { RootState } from '@/store/store';

interface MenuItemData {
    id: string;
    label: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    href: string;
    isHighlighted?: boolean;
}

const menuItems: MenuItemData[] = [
    { id: 'profile', label: 'Profile', icon: User, href: '/profile' },
    { id: 'address', label: 'Address', icon: Map, href: '/address' },
    {
        id: 'orders',
        label: 'My Orders',
        icon: ShoppingBag,
        href: '/orders',
    },
    {
        id: 'help',
        label: 'Help Center',
        icon: HelpCircle,
        href: '/help',
    },
    {
        id: 'contact',
        label: 'Contact Us',
        icon: Phone,
        href: 'https://docs.google.com/forms/d/e/1FAIpQLScIL6_pKi9mhxoOe3SJv2-wG9LI5j31IHrB7x_I0T8pPEpaUA/viewform?usp=header',
    },
    {
        id: 'about',
        label: 'About Us',
        icon: ExternalLink,
        href: '/help',
    },
    {
        id: 'logout',
        label: 'Logout',
        icon: LogOut,
        href: '/',
    },
];

export default function Menu() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { isAuthenticated, isInitialized } = useSelector(
        (state: RootState) => state.auth
    );

    // Redirect if not authenticated
    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace(
                '/auth/login' +
                    `?callbackUrl=${encodeURIComponent(window.location.href)}`
            );
        }
    }, [router]);

    console.log('pp');

    // Optionally, you can show a loader until auth state is initialized
    if (!isInitialized) {
        return <div className='text-white p-4'>Loading...</div>;
    }

    if (!isAuthenticated) {
        // Return null to avoid rendering menu before redirect
        return null;
    }

    const handleItemClick = (href: string) => {
        if (href === '/') {
            router.push('/');
            dispatch(logout());
        }
        router.push(href);
    };

    return (
        <>
            <Header />
            <div className='min-h-lvh md:pt-[70px] pt-[65px] text-white'>
                <div className='px-4 pb-6'>
                    <div className='space-y-2 '>
                        {menuItems.map((item) => (
                            <MenuItem
                                key={item.id}
                                id={item.id}
                                label={item.label}
                                href={item.href}
                                icon={item.icon}
                                isHighlighted={item.isHighlighted}
                                onClick={handleItemClick}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
