import BottomNav from '@/components/bottomNav';
import Homepage from '@/components/Home/Homepage';
import React from 'react';

export default function page() {
    return (
        <main className='min-h-svh relative max-h-svh bg-[#171717] overflow-y-auto scrollbar-hide'>
            <div className='max-w-[430px] text-white mx-auto'>
                <Homepage />
                <BottomNav />
            </div>
        </main>
    );
}
