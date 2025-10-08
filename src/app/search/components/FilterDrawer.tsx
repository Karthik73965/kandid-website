'use client';

import { useState } from 'react';
import { X, ChevronDown, ChevronUp } from 'lucide-react';

interface FilterDrawerProps {
    filters: { [key: string]: { [key: string]: number } };
    appliedFilters: { [key: string]: string[] | undefined };
    onFiltersApply: (filters: { [key: string]: string[] | undefined }) => void;
    onClose: () => void;
}

export default function FilterDrawer({
    filters,
    appliedFilters,
    onFiltersApply,
    onClose,
}: FilterDrawerProps) {
    const [localFilters, setLocalFilters] = useState(appliedFilters || {});

    const [expandedSections, setExpandedSections] = useState({});

    const toggleSection = (section: keyof typeof expandedSections) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    const handleFilterChange = (filterType: string, value: string) => {
        const currentValues = localFilters[filterType] || [];
        const newValues = currentValues.includes(value)
            ? currentValues.filter((v: string) => v !== value)
            : [...currentValues, value];

        setLocalFilters({
            ...localFilters,
            [filterType]: newValues.length > 0 ? newValues : undefined,
        });
    };

    const clearAllFilters = () => {
        setLocalFilters({});
    };

    const handleApplyFilters = () => {
        onFiltersApply(localFilters);
        onClose();
    };

    const renderFilterSection = (
        title: string,
        filterKey: string,
        data: { [key: string]: number }
    ) => {
        if (!data || Object.keys(data).length === 0) return null;

        return (
            <div className='border-b border-gray-800 '>
                <button
                    onClick={() =>
                        toggleSection(
                            filterKey as keyof typeof expandedSections
                        )
                    }
                    className='w-full flex items-center justify-between p-4 text-white'
                >
                    <span className='font-medium'>{title}</span>
                    {expandedSections[
                        filterKey as keyof typeof expandedSections
                    ] ? (
                        <ChevronUp className='w-5 h-5' />
                    ) : (
                        <ChevronDown className='w-5 h-5' />
                    )}
                </button>
                {expandedSections[
                    filterKey as keyof typeof expandedSections
                ] && (
                    <div className='px-4 max-h-[180px] scrollbar overflow-y-auto scrollbar-thumb-gray-700 scrollbar-track-[#0000]'>
                        {Object.entries(data).map(([value, count]) => (
                            <label
                                key={value}
                                className='flex items-center cursor-pointer my-2'
                            >
                                <input
                                    type='checkbox'
                                    checked={(
                                        localFilters[filterKey] || []
                                    ).includes(value)}
                                    onChange={() =>
                                        handleFilterChange(filterKey, value)
                                    }
                                    className='hidden'
                                />
                                <div
                                    className={`w-5 h-5 border-2 rounded mr-3 flex items-center justify-center ${
                                        (
                                            localFilters[filterKey] || []
                                        ).includes(value)
                                            ? 'border-yellow-400 btn-bg'
                                            : 'border-gray-400'
                                    }`}
                                >
                                    {(localFilters[filterKey] || []).includes(
                                        value
                                    ) && (
                                        <svg
                                            className='w-3 h-3 text-black'
                                            fill='currentColor'
                                            viewBox='0 0 20 20'
                                        >
                                            <path
                                                fillRule='evenodd'
                                                d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                                                clipRule='evenodd'
                                            />
                                        </svg>
                                    )}
                                </div>
                                <span className='text-white flex-1'>
                                    {value}
                                </span>
                                <span className='text-gray-400 text-sm'>
                                    ({count})
                                </span>
                            </label>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderColorFilterSection = (
        title: string,
        filterKey: string,
        data: { [key: string]: number }
    ) => {
        if (!data || Object.keys(data).length === 0) return null;

        return (
            <div className='border-b border-gray-800 '>
                <button
                    onClick={() =>
                        toggleSection(
                            filterKey as keyof typeof expandedSections
                        )
                    }
                    className='w-full flex items-center justify-between p-4 text-white'
                >
                    <span className='font-medium'>{title}</span>
                    {expandedSections[
                        filterKey as keyof typeof expandedSections
                    ] ? (
                        <ChevronUp className='w-5 h-5' />
                    ) : (
                        <ChevronDown className='w-5 h-5' />
                    )}
                </button>
                {expandedSections[
                    filterKey as keyof typeof expandedSections
                ] && (
                    <div className='px-4 max-h-[180px] scrollbar overflow-y-auto scrollbar-thumb-gray-700 scrollbar-track-[#0000]'>
                        {Object.entries(data).map(([value, count]) => (
                            <label
                                key={value}
                                className='flex items-center cursor-pointer my-2'
                            >
                                <input
                                    type='checkbox'
                                    checked={(
                                        localFilters[filterKey] || []
                                    ).includes(value)}
                                    onChange={() =>
                                        handleFilterChange(filterKey, value)
                                    }
                                    className='hidden'
                                />
                                <div
                                    className={`w-5 h-5 border-2 rounded mr-3 flex items-center justify-center ${
                                        (
                                            localFilters[filterKey] || []
                                        ).includes(value)
                                            ? 'border-yellow-400 btn-bg'
                                            : 'border-gray-400'
                                    }`}
                                >
                                    {(localFilters[filterKey] || []).includes(
                                        value
                                    ) && (
                                        <svg
                                            className='w-3 h-3 text-black'
                                            fill='currentColor'
                                            viewBox='0 0 20 20'
                                        >
                                            <path
                                                fillRule='evenodd'
                                                d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                                                clipRule='evenodd'
                                            />
                                        </svg>
                                    )}
                                </div>
                                <span className='text-white flex-1 flex gap-2 items-center'>
                                    <div
                                        className='h-5 aspect-square rounded-full'
                                        style={{
                                            background: `#${
                                                value.split('#')[1] || '000000'
                                            }`,
                                        }}
                                    ></div>
                                    {value.split('#')[0]}
                                </span>
                                <span className='text-gray-400 text-sm'>
                                    ({count})
                                </span>
                            </label>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className='fixed inset-0 z-[100] flex'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-opacity-50'
                onClick={onClose}
            />
            {/* Drawer */}
            <div className='relative mx-auto pb-20 w-[430px] bg-[#1e1e1e] overflow-y-auto scrollbar-hide'>
                {/* Header */}
                <div className='flex items-center justify-between p-4 border-b border-gray-800'>
                    <h2 className='text-white text-lg font-semibold'>
                        Filters
                    </h2>
                    <button
                        onClick={onClose}
                        className='text-white'
                    >
                        <X className='w-6 h-6' />
                    </button>
                </div>

                {/* Clear All */}
                <div className='p-4 border-b border-gray-800'>
                    <button
                        onClick={clearAllFilters}
                        className='text-yellow-400 text-sm font-medium'
                    >
                        Clear All
                    </button>
                </div>

                {/* Filter Sections */}
                {renderFilterSection('Brand', 'brand', filters.brand || {})}
                {renderFilterSection(
                    'Category',
                    'category',
                    filters.category || {}
                )}
                {renderFilterSection(
                    'Sub Category',
                    'subCategory',
                    filters.subCategory || {}
                )}
                {renderColorFilterSection(
                    'Color',
                    'color',
                    filters.color || {}
                )}
                {renderFilterSection(
                    'Material',
                    'material',
                    filters.material || {}
                )}
                {renderFilterSection(
                    'Occasion',
                    'occasion',
                    filters.occasion || {}
                )}
                {renderFilterSection('Style', 'style', filters.style || {})}

                {/* Apply Button */}
                <div className='p-4 fixed bottom-0 w-full max-w-[430px] bg-[#1e1e1e] border-t border-gray-800'>
                    <button
                        onClick={handleApplyFilters}
                        className='w-full btn-bg cursor-pointer text-black py-3 rounded-lg font-semibold'
                    >
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
}
