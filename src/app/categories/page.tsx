'use client';

import { useEffect, useState } from 'react';
import CategorySidebar from './components/CategorySidebar';
import CategoryGrid from './components/CategoryGrid';
import BottomNav from '@/components/bottomNav';
import { useCategories } from './components/use-categories';

type MainTab = 'MEN' | 'WOMEN';

export default function CategoriesPage() {
    const [selectedTab, setSelectedTab] = useState<MainTab>('MEN');
    const [selectedCategory, setSelectedCategory] = useState<string>('');

    const genderParam = selectedTab === 'MEN' ? 'MAN' : 'WOMAN';
    const { categories, loading, error } = useCategories(genderParam);

    // Set first category as selected when categories load
    useEffect(() => {
        if (categories.length > 0) {
            setSelectedCategory(categories[0].id);
        }
    }, [categories]);

    const currentSubcategories =
        categories.find((cat) => cat.id === selectedCategory)?.subcategories ||
        [];


    return (
        <div className='md:mt-[65px] mt-[55px] mb-2 text-white'>
            {/* Main Tabs */}
            <div className='flex justify-center pb-4 md:pt-2 pt-1 space-x-4 text-center px-4'>
                {(['MEN', 'WOMEN'] as MainTab[]).map((tab) => (
                    <div
                        key={tab}
                        onClick={() => {
                            setSelectedTab(tab); // Reset category when switching tabs
                            setSelectedCategory('');
                        }}
                        className={`px-6 py-1 rounded-xl border-2 md:text-[1rem] text-[0.8rem] w-full transition-colors cursor-pointer ${
                            selectedTab === tab
                                ? 'border-yellow-300 bg-amber-300/5 y-text'
                                : 'border-gray-600 text-gray-300 hover:border-gray-500'
                        }`}
                    >
                        {tab}
                    </div>
                ))}
            </div>

            {/* Main Content */}
            <div className='flex gap-x-7 h-[calc(100vh-170px)]'>
                {loading ? (
                    <div className='flex items-center justify-center h-[calc(100vh-140px)] w-full'>
                        <div className='text-center'>
                            <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4'></div>
                            <p className='text-gray-300'>
                                Loading categories...
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Sidebar */}
                        <CategorySidebar
                            categories={categories}
                            selectedCategory={selectedCategory}
                            onCategorySelect={setSelectedCategory}
                        />
                        {/* Content Area */}
                        <div className='flex-1 bg-[#252525] p-4 rounded-3xl overflow-y-auto mr-[1rem]  scrollbar-hide'>
                            <CategoryGrid
                                categoryName={
                                    categories.find(
                                        (cat) => cat.id === selectedCategory
                                    )?.name || ''
                                }
                                subcategories={currentSubcategories}
                                gender={genderParam}
                            />
                        </div>
                    </>
                )}
            </div>
            <BottomNav />
        </div>
    );
}
