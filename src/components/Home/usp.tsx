// const features = [
//   {
//     img: ,
//     message:
//   },
//   {
//     img: "/Star.svg",
//     message:"/fit.svg"
//   },
//   {
//     img: "/Star.svg",
//     message:"/return.svg"
//   },

// ];

export default function Usp() {
    return (
        <div className=' mb-20'>
            <div className='flex gap-0 px-12'>
                <div className='relative w-full'>
                    <img className='w-20 mx-auto' src='/Star.svg' alt='img' />
                    <img
                        className='w-16 absolute z-10 -translate-1/2 top-1/2 left-1/2'
                        src='/tryBuy.svg'
                        alt='img'
                    />
                </div>
                <div className='relative w-full'>
                    <img className='w-20 mx-auto' src='/Star.svg' alt='img' />
                    <img
                        className='w-16 absolute z-10 -translate-1/2 top-1/2 left-1/2'
                        src='/fit.svg'
                        alt='img'
                    />
                </div>
                <div className='relative w-full'>
                    <img className='w-20 mx-auto' src='/Star.svg' alt='img' />
                    <img
                        className='w-16 absolute z-10 -translate-1/2 top-1/2 left-1/2'
                        src='/return.svg'
                        alt='img'
                    />
                </div>
            </div>
        </div>
    );
}
