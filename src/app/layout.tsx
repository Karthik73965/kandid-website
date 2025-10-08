import type { Metadata, Viewport } from 'next';
import {
    Inter,
    Montserrat,
    Noto_Sans,
    Noto_Sans_JP,
    Poppins,
    Roboto,
} from 'next/font/google';
import './globals.css';
import { ReduxProvider } from '@/store/redux-provider';
import Header from '@/components/Header';
import { Toaster } from 'react-hot-toast';
import SideThings from '@/components/ui/SideThings';

const inter = Inter({
    variable: '--font-inter',
    subsets: ['latin'],
    display: 'swap',
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const roboto = Roboto({
    variable: '--font-roboto',
    subsets: ['latin'],
    display: 'swap',
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const montserrat = Montserrat({
    variable: '--font-montserrat',
    subsets: ['latin'],
    display: 'swap',
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const notoSans = Noto_Sans({
    variable: '--font-noto-sans',
    subsets: ['latin'],
    display: 'swap',
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

const poppins = Poppins({
    variable: '--font-poppins',
    subsets: ['latin'],
    display: 'swap',
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
};

export const metadata: Metadata = {
    title: 'Get Latest Fashion Delivered in just 60 minutes',
    description:
        'Buy Latest Trendy Styles from Authentic Fashion Brands delivered in 60 minutes with a Try and buy option',
    icons: {
        icon: '/favicon.ico',
        apple: '/apple-touch-icon.png',
        shortcut: '/favicon-32x32.png',
    },
    openGraph: {
        title: 'Get Latest Fashion Delivered in just 60 minutes',
        description:
            'Buy Latest Trendy Styles from Authentic Fashion Brands delivered in 60 minutes with a Try and buy option',
        url: 'https://kandid.me',
        siteName: 'Kandid',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'Kandid Open Graph Image',
            },
        ],
        locale: 'en_US',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Get Latest Fashion Delivered in just 60 minutes',
        description:
            'Buy Latest Trendy Styles from Authentic Fashion Brands delivered in 60 minutes with a Try and buy option',
        images: ['/og-image.png'],
    },
    robots: {
        index: true,
        follow: true,
    },
    manifest: '/site.webmanifest',
    verification: {
        google: 'google-site-verification=your-verification-code',
        yandex: 'yandex-verification: your-verification-code',
    },
    alternates: {
        canonical: '',
    },
    keywords: [
        'Kandid',
        'delivery',
        'fashion delivery',
        'fast delivery',
        'online shopping',
        'e-commerce',
        'grocery delivery',
        'express delivery',
        'same day delivery',
    ],
    authors: [
        {
            name: 'Kandid Team',
            url: '/about',
        },
    ],
    creator: 'Kandid Team',
    publisher: 'Kandid',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang='en'
            // className='scrollbar'
        >
            <body
                className={`${inter.variable} ${roboto.variable} ${montserrat.variable} ${notoSans.variable} ${poppins.variable} antialiased`}
            >
                <ReduxProvider>
                    <Toaster position='top-center' />
                    <Header />
                    {children}

                    <SideThings />
                </ReduxProvider>
            </body>
        </html>
    );
}
