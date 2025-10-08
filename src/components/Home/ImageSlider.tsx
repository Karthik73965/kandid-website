import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';

const slides = [
    {
        id: 1,
        imageUrl: '/homeSlider1.svg', // replace with your real paths
    },
    {
        id: 2,
        imageUrl: '/homeSlider1.svg',
    },
    {
        id: 3,
        imageUrl: '/homeSlider1.svg',
    },
];

export default function ImageSlider() {
    const state = {
        x: null as null | number,
        y: null as null | number,
        horizontal: null as null | boolean,
    };
    return (
        <div
            className='px-3 mx-auto rounded-xl flex overflow-hidden'
            onTouchMoveCapture={(e: React.TouchEvent) => {
                const tx = e.touches[0].clientX;
                const ty = e.touches[0].clientY;
                if (state.horizontal === null) {
                    e.stopPropagation();
                    if (state.x === null && state.y === null) {
                        state.x = tx;
                        state.y = ty;
                    } else {
                        if (
                            (state.x != tx &&
                                state.y != ty &&
                                Math.abs(state.x! - tx) >
                                    Math.abs(state.y! - ty)) ||
                            (state.x != tx && state.y == ty)
                        ) {
                            state.horizontal = true;
                        } else if (
                            (state.x != tx &&
                                state.y != ty &&
                                Math.abs(state.x! - tx) <
                                    Math.abs(state.y! - ty)) ||
                            (state.x == tx && state.y != ty)
                        ) {
                            state.horizontal = false;
                        }
                    }
                } else {
                    if (!state.horizontal) {
                        e.stopPropagation();
                    }
                }
            }}
            onTouchEndCapture={(e: React.TouchEvent) => {
                state.x = null;
                state.y = null;
                state.horizontal = null;
            }}
        >
            <Carousel
                axis={'horizontal'}
                autoPlay={true}
                infiniteLoop={true}
                interval={3000}
                showStatus={false}
                showThumbs={false}
                renderIndicator={(ch, isSelected, i, l) => {
                    return (
                        <li
                            aria-label={l}
                            value={i}
                            onClick={ch}
                            className={`rounded-4xl mx-[2px] h-[6px] inline-block drop-shadow-black drop-shadow-2xl bg-white transition-all ${
                                isSelected ? ' w-[20px]' : ' w-[6px]'
                            }`}
                        ></li>
                    );
                }}
            >
                {slides.map((e, i) => (
                    <img
                        src={slides[i].imageUrl}
                        key={i}
                        alt=''
                        width={'100%'}
                    />
                ))}
            </Carousel>
        </div>
    );
}
