import React from 'react';
export default function Footer() {
    return (
        <footer className='bg-[#1e1e1e] bg text-white py-8 px-6'>
            <div className='max-w-6xl mx-auto'>
                <div className=''>
                    <div className='col-span-2 mt-5 md:col-span-1'>
                        <div className='grid grid-cols-2 gap-6'>
                            {/* Top Categories & About us */}
                            <div className='space-y-8'>
                                <div>
                                    <h3 className='text-white font-poppins text-[16px] font-semibold mb-4 uppercase tracking-wide'>
                                        TOP CATEGORIES
                                    </h3>
                                    <ul className='inter'>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Top Wear
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Bottomwear
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Athleisure
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Co-ords
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Dresses
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                SleepWear
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                InnerWear
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Jumpsuits
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                                <div className='col-span-2  md:col-span-1'>
                                    <h3 className='text-white mb-4 font-poppins font-semibold text-[16px] uppercase tracking-wide'>
                                        ABOUT US
                                    </h3>
                                    <img
                                        className='w-40'
                                        src='/kandid.svg'
                                        alt=''
                                    />
                                    <p className='text-gray-400 text-[10px]'>
                                        Latest Fashion Delivered in 60 Minutes
                                    </p>
                                </div>
                            </div>

                            {/* Help & Policies Quick */}
                            <div className='space-y-5'>
                                <div className='space-y-2'>
                                    <h3 className='text-white font-poppins text-[16px] font-semibold mb-2  uppercase tracking-wide'>
                                        QUICK LINKS
                                    </h3>
                                    <ul className=''>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Offer Zone
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Brands
                                            </a>
                                        </li>
                                    </ul>
                                    <div className='flex gap-2'>
                                        <img
                                            src='/linkedin.svg'
                                            alt='Instagram'
                                        />
                                        <img
                                            src='/instagram.svg'
                                            alt='LinkedIn'
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h3 className='text-white mb-2 font-poppins font-semibold text-[16px] uppercase tracking-wide'>
                                        HELP
                                    </h3>
                                    <ul className='inter'>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Contact Us
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                FAQ&apos;s
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Track Order
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h3 className='text-white mb-2 font-poppins font-semibold text-[16px] uppercase tracking-wide'>
                                        POLICIES
                                    </h3>
                                    <ul className='inter'>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Terms and Conditions
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href='#'
                                                className='text-gray-300 hover:text-white text-sm'
                                            >
                                                Privacy Policy
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Copyright */}
                <div className=' pt-6'>
                    <p className='text-gray-400 text-sm text-center font-roboto'>
                        All rights reserved © 2025 Emilight Technologies Pvt.
                        Ltd.
                    </p>
                </div>
            </div>
        </footer>
    );
}
