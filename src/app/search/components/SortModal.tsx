'use client';

import { X } from 'lucide-react';

interface SortModalProps {
    currentSort: string;
    onSortChange: (sort: 'REL' | 'ASC' | 'DSC') => void;
    onClose: () => void;
}

const sortOptions = [
    { value: 'REL', label: 'Relevance' },
    { value: 'ASC', label: 'Price: Low to High' },
    { value: 'DSC', label: 'Price: High to Low' },
];

export default function SortModal({
    currentSort,
    onSortChange,
    onClose,
}: SortModalProps) {
    const handleSortSelect = (sortValue: string) => {
        onSortChange(sortValue as 'REL' | 'ASC' | 'DSC');
        onClose();
    };

    return (
        <div className='fixed inset-0 z-50 flex items-end justify-center'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-black/10 bg-opacity-50'
                onClick={onClose}
            />

            {/* Modal */}
            <div className='relative bg-[#1e1e1e] rounded-t-2xl w-full max-w-md p-6 animate-slide-up'>
                {/* Header */}
                <div className='flex items-center justify-between mb-6'>
                    <h3 className='text-lg font-semibold text-white'>
                        Sort By
                    </h3>
                    <button
                        onClick={onClose}
                        className='text-gray-400 hover:text-white'
                    >
                        <X className='w-6 h-6' />
                    </button>
                </div>

                {/* Sort Options */}
                <div className='space-y-4'>
                    {sortOptions.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => handleSortSelect(option.value)}
                            className='w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-800 transition-colors'
                        >
                            <span className='text-white'>{option.label}</span>
                            <div
                                className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${
                                    currentSort === option.value
                                        ? 'border-yellow-400 btn-bg'
                                        : 'border-gray-400'
                                }`}
                            >
                                {currentSort === option.value && (
                                    <div className='w-2 h-2 rounded-full bg-black' />
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
