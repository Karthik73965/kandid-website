"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCategories } from "@/app/categories/components/use-categories";
import { SearchableProduct } from "@/types/models";

interface SearchOverlayProps {
    onClose: () => void;
}

const popularSearches = [
    "Women's kurti",
    "Men's shirt",
    "Women's kurta",
    "Casual wear",
    "Formal shirts",
    "Ethnic wear",
];

export default function SearchOverlay({ onClose }: SearchOverlayProps) {
    const [searchText, setSearchText] = useState("");
    const [products, setProducts] = useState<SearchableProduct[]>([]);
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

    useEffect(() => {
        if (searchText.trim().length > 0) {
            fetchAutoComplete(searchText);
        } else setProducts([]);
    }, [searchText]);

    const fetchAutoComplete = async (searchText: string) => {
        const response = await fetch(
            `${backendUrl}/products/autocomplete?q=${encodeURI(searchText)}`
        );
        if (response.ok) {
            response.json().then((data) => setProducts(data));
        }
    };

    const router = useRouter();
    const { categories, loading } = useCategories();

    const handleSearch = (text: string) => {
        if (text.trim().length > 0) {
            router.push(`/search?text=${encodeURIComponent(text)}`);
        } else {
            router.push(`/search`);
        }
        onClose();
    };

    const handleCategoryClick = (categoryId: string) => {
        router.push(`/search?category=${categoryId}`);
        onClose();
    };

    const handlePopularSearchClick = (searchTerm: string) => {
        router.push(`/search?text=${encodeURIComponent(searchTerm)}`);
        onClose();
    };

    return (
        <div className='fixed inset-0 bg-[#1e1e1e] z-[100000] max-w-[470px] mx-auto'>
            {/* Header */}
            <div className='flex items-center justify-between px-4 py-3 border-b border-gray-800'>
                <button onClick={onClose} className='text-white'>
                    <ArrowLeft className='w-6 h-6' />
                </button>
                <div className='flex items-center space-x-2'></div>
                <div className='flex items-center space-x-3'></div>
            </div>

            {/* Search Input */}
            <div className='px-4 py-4'>
                <div className='relative'>
                    <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
                    <input
                        type='text'
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyPress={(e) =>
                            e.key === "Enter" && handleSearch(searchText)
                        }
                        placeholder='Search clothes, brands'
                        className='w-full pl-10 pr-4 py-3 bg-[#111111] border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-gray-500'
                        autoFocus
                    />
                </div>
            </div>

            {/* Popular Searches */}
            <div className='px-4 mb-6'>
                <h3 className='text-white font-medium mb-3'>
                    Popular searches
                </h3>
                <div className='flex space-x-3 scrollbar-hide overflow-x-auto pb-2'>
                    {popularSearches.map((search, index) => (
                        <button
                            key={index}
                            onClick={() => handlePopularSearchClick(search)}
                            className='flex-shrink-0 bg-[#111111] text-white px-4 py-2 rounded-full text-sm border border-gray-600 hover:border-gray-500'
                        >
                            {search}
                        </button>
                    ))}
                </div>
            </div>

            {/* Categories */}

            {/* Autocomplete type thing */}
            <div className=''>
                {products.length > 0 ? (
                    products.map((p, i) => (
                        <div
                            key={i}
                            className='h-20 mx-4 my-1 bg-[#2f2f2f] flex items-center rounded-2xl'
                            onClick={() => {
                                router.push(`/product/${p.code}`);
                            }}
                        >
                            <img
                                src={p.visuals[0].dataURL}
                                className='h-full p-2 rounded-xl'
                            />
                            <span className='px-2'>{p.name}</span>
                        </div>
                    ))
                ) : (
                    <div className='px-4'>
                        <h3 className='text-white font-medium mb-3'>
                            Categories
                        </h3>
                        {loading ? (
                            <div className='flex space-x-4 overflow-x-auto pb-4'>
                                {[...Array(5)].map((_, index) => (
                                    <div
                                        key={index}
                                        className='flex-shrink-0 flex flex-col items-center space-y-2'
                                    >
                                        <div className='w-16 h-16 rounded-full bg-gray-700 animate-pulse'></div>
                                        <div className='w-12 h-3 bg-gray-700 rounded animate-pulse'></div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className='flex space-x-4 overflow-x-auto pb-4'>
                                {categories.map((category) => (
                                    <button
                                        key={category.id}
                                        onClick={() =>
                                            handleCategoryClick(category.name)
                                        }
                                        className='flex-shrink-0 flex flex-col items-center space-y-2'
                                    >
                                        <div className='w-16 h-16 rounded-full overflow-hidden bg-[#111111] flex items-center justify-center'>
                                            <img
                                                src={
                                                    category.subcategories[0]
                                                        .image ||
                                                    "/icons/top.svg"
                                                }
                                                // src={"/icons/top.svg"}
                                                alt={category.name}
                                                className='w-full h-full object-cover'
                                            />
                                        </div>
                                        <span className='text-white text-sm text-center'>
                                            {category.name}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}  
            </div>
        </div>
    );
}
