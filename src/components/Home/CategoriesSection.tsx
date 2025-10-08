import { RootState } from '@/store/store';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

interface CategoryResponse {
    [categoryName: string]: Array<{
        [subcategoryName: string]: string;
    }>;
}

interface Subcategory {
    id: string;
    name: string;
    image: string;
}

interface Category {
    id: string;
    name: string;
    subcategories: Subcategory[];
}
export default function CategoriesSection({ gender }: { gender?: string }) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [categories, setCategories] = useState<Category[]>([]);
    const router = useRouter();
    // const { isAuthenticated, token } = useSelector(
    //     (state: RootState) => state.auth
    // );
    const fetchCategories = async () => {
        // if (!isAuthenticated) return;

        try {
            const res = await fetch(
                `${backendUrl}/products/categories?gender=${gender}`,
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        // Authorization: token || "",
                    },
                }
            );
            if (!res.ok) {
                throw new Error('Failed to fetch categories');
            }
            const data: CategoryResponse = await res.json();

            const transformedCategories: Category[] = Object.entries(data).map(
                ([categoryName, subcategoriesArray]) => {
                    const subcategories: Subcategory[] = subcategoriesArray.map(
                        (subcat, index) => {
                            const [name, image] = Object.entries(subcat)[0];
                            return {
                                id: `${categoryName.toLowerCase()}-${name
                                    .toLowerCase()
                                    .replace(/\s+/g, '-')}-${index}`,
                                name,
                                image,
                            };
                        }
                    );

                    return {
                        id: categoryName.toLowerCase().replace(/\s+/g, '-'),
                        name: categoryName,
                        subcategories,
                    };
                }
            );

            setCategories(transformedCategories);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [gender]);
    return (
        <div className='px-3 py-3 '>
            <h2 className='text-white md:text-2xl text-xl font-roboto mb-3'>
                Categories
            </h2>
            <div className='flex gap-6 pr-5 md:px-5 overflow-x-auto scrollbar-hide '>
                {categories.map((cat, idx) => (
                    <div
                        onClick={() =>
                            router.push(
                                `/search?category=${cat.name}&gender=${gender}`,
                                {
                                    scroll: true,
                                }
                            )
                        }
                        key={idx}
                        className='flex flex-col items-center w-[5rem] cursor-pointer'
                    >
                        <div className='md:w-17 md:h-17 w-16 h-16 rounded-full border-2 border-white overflow-hidden '>
                            <img
                                src={
                                    cat.subcategories[0]?.image ||
                                    '/placeholder.png'
                                }
                                className='w-full h-full object-cover'
                            />
                        </div>
                        <span className='md:text-sm text-xs font-inter text-white mt-2 text-center whitespace-nowrap'>
                            {cat.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
