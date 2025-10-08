'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface MenuItemProps {
    id: string;
    label: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    href: string;
    isHighlighted?: boolean;
    onClick: (href: string) => void;
}

export default function MenuItem({
    label,
    icon: IconComponent,
    href,
    isHighlighted,
    onClick,
}: MenuItemProps) {
    return (
        <button
            onClick={() => onClick(href)}
            className={`w-full cursor-pointer flex items-center justify-between p-4 rounded-lg transition-all duration-200 active:scale-95 hover:bg-yellow-300 active:bg-yellow-300 group hover:text-black hover:shadow-lg bg-transparent text-white`}
        >
            <div className='flex items-center space-x-4'>
                <IconComponent
                    className={`w-6 h-6 transition-colors group-hover:text-black group-active:text-black text-gray-300
                    `}
                />
                <span
                    className={`text-lg font-medium transition-colors group-hover:text-black group-active:text-black text-gray-300`}
                >
                    {label}
                </span>
            </div>

            <ChevronRight
                className={`w-5 h-5 transition-colors group-hover:text-black group-active:text-black text-gray-300`}
            />
        </button>
    );
}
