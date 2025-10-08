'use client';

import { useRouter } from 'next/navigation';
import { useCategories } from './use-categories';

interface Subcategory {
    id: string;
    name: string;
    image: string;
}

interface CategoryGridProps {
    categoryName: string;
    subcategories: Subcategory[];
    gender: string;
}

export default function CategoryGrid({
    subcategories,
    gender,
}: CategoryGridProps) {
    const router = useRouter();

    return (
        <div className=''>
            {/* Category Title */}
            {/* <h2 className="text-xl font-semibold poppins-medium  text-white mb-6">{categoryName}</h2> */}

            {/* Subcategories Grid */}
            <div className='grid grid-cols-2 md:gap-y-2 xs:gap-y-4 gap-y-5 py-3 '>
                {subcategories.map((subcategory) => (
                    <button
                        onClick={() =>
                            router.push(
                                `/search?subCategory=${subcategory.name}&gender=${gender}`
                            )
                        }
                        key={subcategory.id}
                        className='items-center rounded-lg transition-all flex flex-col ease-in-out duration-200 active:scale-95 cursor-pointer'
                    >
                        {/* Image */}
                        {/* <div className=' overflow-hidden rounded-lg flex justify-center'> */}
                        <img
                            src={subcategory.image}
                            alt={subcategory.name}
                            className='aspect-square md:w-[6rem] xs:w-[4.5rem] w-[3.5rem] object-cover transition-transform duration-300 rounded-lg hover:drop-shadow-[0_0_5px_#ffffff99] active:scale-95 active:drop-shadow-[0_0_5px_#ffffff99]'
                        />
                        {/* </div> */}

                        {/* </div> */}
                        <div className=' bottom-[-35] left-0 right-0 '>
                            <div className=' bg-opacity-60 rounded '>
                                <span className='text-white md:text-sm text-xs md:font-medium'>
                                    {subcategory.name}
                                </span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            {/* Empty State */}
            {subcategories.length === 0 && (
                <div className='flex flex-col items-center justify-center py-12'>
                    <div className='text-gray-500 text-center'>
                        <svg
                            className='w-16 h-16 mx-auto mb-4 opacity-50'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={1}
                                d='M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'
                            />
                        </svg>
                        <p className='text-lg font-medium mb-2'>
                            No items found
                        </p>
                        <p className='text-sm'>This category is coming soon</p>
                    </div>
                </div>
            )}
        </div>
    );
}
