import { Search } from 'lucide-react';
import { useState } from 'react';
import SearchOverlay from '../SearchOverlay';

export const SearchBar = () => {
    const [showSearchOverlay, setShowSearchOverlay] = useState(false);
    return (
        <div className='px-3 my-2 '>
            <div className='flex items-center bg-zinc-800 h-[40px] rounded-full px-4 py-2  w-full'>
                <Search className='text-zinc-400 mr-2 h-5 w-6' />
                <div
                    className='bg-transparent font-inter outline-none border-none text-zinc-400 text-sm w-full cursor-pointer'
                    onClick={() => {
                        {
                            setShowSearchOverlay(true);
                        }
                    }}
                >
                    Search clothes, brands
                </div>
                {showSearchOverlay && (
                    <SearchOverlay
                        onClose={() => setShowSearchOverlay(false)}
                    />
                )}
            </div>
        </div>
    );
};
