'use client';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function SideThings() {
    return (
        <>
            <div className='kandid-logo fixed bottom-5 left-3'>
                <Link
                    href='/'
                    className='flex flex-col items-center'
                >
                    <img
                        className='w-[15rem]'
                        src='/kandid.svg'
                        alt='logo'
                    />

                    <p className='text-white  text-[11px] font-montserrat font-medium p-0 -m-1'>
                        Latest Fashion Delivered in 60 Minutes
                    </p>
                </Link>
            </div>
            <div className='kandid-logo flex flex-col fixed bottom-5 w-[34px] right-5 gap-5'>
                <Link
                    href='https://www.instagram.com/kandid.me/'
                    target='_blank'
                >
                    <img
                        src='/instagram.svg'
                        alt='logo'
                    />
                </Link>
                <Link
                    href='https://www.linkedin.com/company/getkandidd/'
                    target='_blank'
                >
                    <img
                        src='/linkedin.svg'
                        alt='logo'
                    />
                </Link>
                <img
                    onClick={() => {
                        navigator.clipboard
                            .writeText('keshav@kandid.me')
                            .then(() => {
                                toast.success('Email copied to clipboard!');
                            })
                            .catch(() => {
                                toast.error('Failed to copy email.');
                            });
                    }}
                    className='cursor-pointer'
                    src='/email.svg'
                    alt='logo'
                />
                <Link
                    href='https://wa.me/+919305709846'
                    target='_blank'
                >
                    <img
                        src='/whatsapp.svg'
                        alt='logo'
                    />
                </Link>
            </div>
        </>
    );
}
