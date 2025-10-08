"use client";

import { Category } from "./use-categories";

interface CategorySidebarProps {
    categories: Category[];
    selectedCategory: string;
    onCategorySelect: (categoryId: string) => void;
}

export default function CategorySidebar({
    categories,
    selectedCategory,
    onCategorySelect,
}: CategorySidebarProps) {
    return (
        <div className='w-24 ml-[1rem] border-r rounded-2xl bg-[#252525] border-gray-800 flex flex-col h-full overflow-y-scroll scrollbar-hide '>
            {/* Categories */}
            <div className='flex-1 py-4'>
                {categories.map((category) => (
                    <button
                        className='w-full md:py-3 mb-2 py-1.5 justify-center flex-col items-center text-center'
                        key={category.id}
                        onClick={() => onCategorySelect(category.id)}
                    >
                        <div
                            className={`w-full text-xs font-medium transition-colors flex flex-row cursor-pointer ${
                                selectedCategory === category.id
                                    ? "before:w-1.5 before:bg-white before:rounded-r-3xl before:flex "
                                    : "text-gray-300 hover:text-white "
                            }`}
                        >
                            <div className='flex flex-1/2 flex-col items-center'>
                                <div className='w-15 h-15 rounded-lg overflow-hidden mb-1'>
                                    <img
                                        src={category.subcategories[0]?.image}
                                        alt={category.name}
                                        className='w-full h-full object-cover'
                                    />
                                </div>
                            </div>
                        </div>
                        <span className='text-center leading-tight md:text-sm text-xs'>
                            {category.name}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
