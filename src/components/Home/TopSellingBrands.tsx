import { MoveRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
const brands = [
    {
        id: 1,
        name: 'Bewakoof',
        image: 'https://ik.imagekit.io/tryo/cdnasset-bwk-brand-logo.png?tr=w-400',
        discountText: 'Get upto 69% discount on bewakoof',
    },
    {
        id: 2,
        name: 'The Souled Store',
        image: 'https://ik.imagekit.io/tryo/cdnasset-tss-logo-v2.png?tr=w-400',
        discountText: 'Get upto 69% discount on Souled Store',
    },
    {
        id: 3,
        name: 'Onemile',
        image: 'https://ik.imagekit.io/tryo/cdnasset-oml-logo-v2.png?tr=w-400',
        discountText: 'Get upto 69% discount on Souled Store',
    },
    {
        id: 4,
        name: 'Keshubaba',
        image: 'https://ik.imagekit.io/tryo/cdnasset-ksb-brand-logo.png?tr=w-400',
        discountText: 'Get upto 69% discount on bewakoof',
    },
];

export default function TopSellingBrands() {
    const router = useRouter();
    const handleExploreMore = () => {
        router.push('/search');
    };
    return (
        <section className='text-white py-5 px-4'>
            <h2 className='md:text-2xl text-xl mb-6 font-roboto'>
                Our Top Brands
            </h2>
            <div className='grid grid-cols-2 font-poppins font-medium '>
                {brands.map((brand) => (
                    <div
                        key={brand.id}
                        onClick={() => {
                            router.push(`/search?brand=${brand.name}`);
                        }}
                        className='rounded-xl overflow-hidden relative flex flex-col items-center '
                    >
                        <img
                            src={brand.image}
                            alt={brand.name}
                            className='md:w-[10rem] xs:w-[9rem] w-[8rem] h-auto object-cover rounded-xl cursor-pointer'
                        />
                        <div className='text-sm text-center mb-5 mt-1 w-full font-bold'>
                            {brand.name}
                        </div>
                    </div>
                ))}
            </div>

            <div className='mt-2 flex  text-center  justify-center '>
                <button
                    className='btn-bg  text-black font-bold px-6 py-3 rounded-md w-[300px]  flex items-center gap-2 cursor-pointer'
                    onClick={handleExploreMore}
                >
                    <span className='mx-auto flex gap-x-2 font-poppins font-medium md:text-lg '>
                        Explore More <MoveRight />
                    </span>
                </button>
            </div>
        </section>
    );
}
