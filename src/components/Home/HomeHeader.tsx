import flash from '@/assests/flash.svg';
export const HomeHeader = () => {
    return (
        <div>
            <div className='bg-black font-inter text-white flex justify-between items-center px-4 py-2 text-sm'>
                <div>
                    <span className='y-text text-2xl font-semibold'>
                        Delivery In{' '}
                        <img
                            className='inline w-5'
                            src={flash.src}
                            alt=''
                        />
                    </span>{' '}
                    60 Mins,
                    <br /> <span>Home </span>
                </div>
                <div className='font-bold'>
                    Try & <span className='y-text'>Buy</span>
                </div>
            </div>
            <div className='btn-bg font-medium font-inter text-black px-4 py-2 text-sm '>
                We deliver from 9 AM to 10 PM only. You can order at night and
                schedule it for the next day.
            </div>
        </div>
    );
};
