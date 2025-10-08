
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useProductsSearch } from './hooks/use-products-search';
import FilterDrawer from './components/FilterDrawer';
import SortModal from './components/SortModal';
import { SmallProductCard } from '@/components/ui/SmallProductCard';
import FloatingCart from '@/components/ui/FloatingCart';
import { useMotionValueEvent, useScroll } from 'framer-motion';

export default function SearchPage() {
    const searchParams = useSearchParams();
    const ss = searchParams
        .entries()
        .filter(([key]) => key !== 'text')
        .toArray();
    const searchText = searchParams.get('text') || '';
    const handleInitialFilters = () => {
        if (ss.length > 0) {
            const initialFilters = ss.map(([k, v]) => {
                if (k === 'priceTo' || k === 'priceFrom') {
                    return [k, Number(v)];
                } else return [k, Array.of(v)];
            });

            return Object.fromEntries(initialFilters);
        }
        return {};
    };
    const scrollLock = useRef(false);
    const intObvRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLElement>(null);
    const [showFilterDrawer, setShowFilterDrawer] = useState(false);
    const [showSortModal, setShowSortModal] = useState(false);
    const [sortBy, setSortBy] = useState<'REL' | 'ASC' | 'DSC'>('REL');
    const [appliedFilters, setAppliedFilters] = useState<{
        [key: string]: string[] | undefined;
    }>(handleInitialFilters());

    // Remove page state - let the hook handle pagination internally
    const { data, loading, loadingMore, error, loadMore } = useProductsSearch({
        searchText,
        pageSize: 6,
        filters: appliedFilters,
        sortType: sortBy,
        scrollLock,
    });

    const handleSortChange = (newSort: 'REL' | 'ASC' | 'DSC') => {
        setSortBy(newSort);
    };

    const handleFiltersApply = (newFilters: {
        [key: string]: string[] | undefined;
    }) => {
        setAppliedFilters(newFilters);
    };
    const products = data?.products || [];

    // Fixed scroll handler with proper dependency handling
    const handleScroll = useCallback(
        (progress: number) => {
            if (scrollLock!.current) return; // Prevent multiple triggers
            console.log(intObvRef.current!.clientHeight, progress);

            if (
                intObvRef.current!.offsetHeight <=
                    progress + window.innerHeight - 80 &&
                !loadingMore &&
                !loading &&
                data! &&
                products.length < data!.total
            ) {
                console.log('loading more', products.length);

                scrollLock.current = true; // Lock scrolling
                loadMore(products.length);
            }
        },
        [products.length, data?.total, loadMore, loadingMore]
    );

    const scrolled = useScroll({ container: scrollRef });
    useMotionValueEvent(scrolled.scrollY, 'change', (e) => {
        // console.log(e);
        handleScroll(e);
    });


    return (
        <main
            ref={scrollRef}
            className='min-h-svh relative max-h-svh bg-[#171717] overflow-y-auto scrollbar-hide'
        >
            <div className='max-w-[430px] text-white mx-auto'>
                <div className='min-h-screen bg-black mt-14 text-white'>
                    {error ? (
                        <>
                            <div className='flex flex-col items-center justify-center my-auto h-full w-full'>
                                <p className='text-red-400 mb-4'>
                                    Failed to load search results
                                </p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className='btn-bg text-black px-4 py-2 rounded-lg'
                                >
                                    Try Again
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            {loading && !data ? (
                                <>
                                    <div className='mt-[65px] grid grid-cols-2 gap-4 mb-20 place-items-center w-full'>
                                        {[...Array(6)].map((_, idx) => (
                                            <div
                                                key={idx}
                                                className='bg-[#242424] w-full max-w-[190px] rounded-lg p-2 animate-pulse'
                                            >
                                                <div className='w-full h-40 bg-gray-700 rounded-md mb-2' />
                                                <div className='h-4 bg-gray-700 rounded mb-1' />
                                                <div className='h-3 bg-gray-700 rounded w-3/4' />
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Search Results Header */}
                                    <div className='px-4 py-3 border-b border-gray-800'>
                                        <p className='text-gray-400 text-sm'>
                                            {data?.total || 0} results{' '}
                                            {searchText.length > 0 ? (
                                                <>
                                                    for &quot;{searchText}&quot;
                                                </>
                                            ) : (
                                                ''
                                            )}
                                        </p>
                                    </div>

                                    {/* Sort and Filter Bar */}
                                    <div className='flex items-center justify-between px-4 py-3 border-b border-gray-800'>
                                        <button
                                            onClick={() =>
                                                setShowSortModal(true)
                                            }
                                            className='flex items-center space-x-2 text-white'
                                        >
                                            <ArrowUpDown className='w-5 h-5' />
                                            <span>Sort</span>
                                        </button>
                                        <button
                                            onClick={() =>
                                                setShowFilterDrawer(true)
                                            }
                                            className='flex items-center space-x-2 text-white'
                                        >
                                            <SlidersHorizontal className='w-5 h-5' />
                                            <span>Filter</span>
                                        </button>
                                    </div>

                                    {/* Products Grid */}
                                    <div
                                        ref={intObvRef}
                                        className='px-4 py-4'
                                    >
                                        {products.length > 0 ? (
                                            <>
                                                <div className='grid grid-cols-2 gap-4 mb-16 place-items-center w-full'>
                                                    {products.map(
                                                        (product, idx) => (
                                                            <SmallProductCard
                                                                key={idx}
                                                                {...product}
                                                            />
                                                        )
                                                    )}
                                                    {/* <div
                                                        ref={intObvRef}
                                                        className='w-full h-[360px]'
                                                    ></div> */}
                                                </div>

                                                {loadingMore && (
                                                    <div className='flex justify-center py-4'>
                                                        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400'></div>
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <div className='text-center py-12'>
                                                <p className='text-gray-400 text-lg'>
                                                    No products found
                                                </p>
                                                <p className='text-gray-500 text-sm mt-2'>
                                                    Try adjusting your search or
                                                    filters
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Filter Drawer */}
                                    {showFilterDrawer && data?.filters && (
                                        <FilterDrawer
                                            filters={data.filters}
                                            appliedFilters={appliedFilters}
                                            onFiltersApply={handleFiltersApply}
                                            onClose={() =>
                                                setShowFilterDrawer(false)
                                            }
                                        />
                                    )}

                                    {/* Sort Modal */}
                                    {showSortModal && (
                                        <SortModal
                                            currentSort={sortBy}
                                            onSortChange={handleSortChange}
                                            onClose={() =>
                                                setShowSortModal(false)
                                            }
                                        />
                                    )}
                                    <FloatingCart className='fixed bottom-3 rounded-lg z-50 -translate-x-1/2 left-1/2 flex justify-center drop-shadow-2xl drop-shadow-black/30' />
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}
