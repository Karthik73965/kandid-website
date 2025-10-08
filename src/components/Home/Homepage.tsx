'use client';
import React, { useState } from 'react';
import { SearchBar } from './SearchHome';
import ImageSlider from './ImageSlider';
import Gender from './Gender';
import CategoriesSection from './CategoriesSection';
import TopPicks from './TopPicks';
import NewArrivals from './NewArrival';
import TopSellingBrands from './TopSellingBrands';
import Usp from './usp';
import FloatingCart from '../ui/FloatingCart';

export default function Homepage() {
    const [gender, setgender] = useState<string>('women');
    const genderParam =
        gender === 'men' ? 'MAN' : gender === 'women' ? 'WOMAN' : '';

    return (
        <div className='md:pt-[60px] pt-[50px] bg-[#171717]'>
            {/* <HomeHeader/> */}
            <SearchBar />
            <Gender
                gender={gender}
                setgender={setgender}
            />
            <ImageSlider />
            <CategoriesSection gender={genderParam} />
            <TopPicks gender={genderParam} />
            <NewArrivals gender={genderParam} />
            <TopSellingBrands />
            <Usp />
            <FloatingCart className='fixed bottom-20 rounded-lg z-50 -translate-x-1/2 left-1/2 flex justify-center drop-shadow-2xl drop-shadow-black/30 ' />
        </div>
    );
}
