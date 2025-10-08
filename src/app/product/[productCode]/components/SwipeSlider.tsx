'use client';

import type React from 'react';
import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Shirt } from 'lucide-react';

interface SwipeSliderProps {
    onAddToCart: () => void;
    onBuyNow: () => void;
}

export default function SwipeSlider({
    onAddToCart,
    onBuyNow,
}: SwipeSliderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [dragPosition, setDragPosition] = useState(183);
    const [sliderWidth, setSliderWidth] = useState(0);
    const sliderRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (sliderRef.current) {
            setSliderWidth(sliderRef.current.clientWidth - 48); // 60px is button width
        }
    }, []);
    useEffect(() => {
        if (sliderWidth > 0 && !isDragging) {
            setDragPosition(sliderWidth / 2);
        }
    }, [sliderWidth]);

    const handleStart = (clientX: number) => {
        setIsDragging(true);
    };

    const handleMove = (clientX: number) => {
        if (!isDragging) return;

        const rect = sliderRef.current?.getBoundingClientRect();
        if (!rect) return;

        const x = clientX - rect.left - 48 / 2; // 30px is half button width
        const newPosition = Math.max(0, Math.min(x, sliderWidth));
        setDragPosition(newPosition);
    };

    const handleEnd = () => {
        if (!isDragging) return;

        const threshold = sliderWidth * 0.8; // 70% threshold

        if (dragPosition < sliderWidth * 0.2) {
            // Swiped left - Add to Cart
            onAddToCart();
            setDragPosition(0);
            setTimeout(() => {
                setDragPosition(sliderWidth / 2); // Reset to center after action
            }, 200); // Delay to allow action to complete
        } else if (dragPosition > threshold) {
            // Swiped right - Buy Now
            onBuyNow();
            setDragPosition(sliderWidth);
            setTimeout(() => {
                setDragPosition(sliderWidth / 2); // Reset to center after action
            }, 200);
        } else {
            // Return to center
            setDragPosition(sliderWidth / 2);
        }

        setIsDragging(false);
    };

    // Mouse events
    const handleMouseDown = (e: React.MouseEvent) => {
        handleStart(e.clientX);
        e.preventDefault();
    };

    // Touch events
    const handleTouchStart = (e: React.TouchEvent) => {
        handleStart(e.touches[0].clientX);
        e.preventDefault();
    };

    useEffect(() => {
        const handleGlobalMouseMove = (e: MouseEvent) => {
            handleMove(e.clientX);
        };

        const handleGlobalTouchMove = (e: TouchEvent) => {
            handleMove(e.touches[0].clientX);
        };

        const handleGlobalEnd = () => {
            handleEnd();
        };

        if (isDragging) {
            document.addEventListener('mousemove', handleGlobalMouseMove);
            document.addEventListener('mouseup', handleGlobalEnd);
            document.addEventListener('touchmove', handleGlobalTouchMove);
            document.addEventListener('touchend', handleGlobalEnd);
        }

        return () => {
            document.removeEventListener('mousemove', handleGlobalMouseMove);
            document.removeEventListener('mouseup', handleGlobalEnd);
            document.removeEventListener('touchmove', handleGlobalTouchMove);
            document.removeEventListener('touchend', handleGlobalEnd);
        };
    }, [isDragging, sliderWidth, dragPosition, handleEnd, handleMove]);

    return (
        <div className='fixed -bottom-2 bg-[#1A1A1C] rounded-t-4xl max-w-[430px] mx-auto left-0 right-0  p-4 px-2 z-50'>
            <div className='flex justify-center '>
                <div
                    ref={sliderRef}
                    className='relative bg-[#282828] rounded-full py-6 h-14 flex items-center px-6 overflow-hidden w-full max-w-[480px]'
                >
                    <div className='flex flex-1/2 items-center justify-between'>
                        <div
                            className='text-white text-[11px] font-medium pointer-events-none xs:text-[13px] xs:font-semibold text-nowrap'
                            style={{
                                opacity:
                                    dragPosition && sliderWidth
                                        ? 1 - dragPosition / sliderWidth
                                        : 0.5,
                            }}
                        >
                            Add to cart
                        </div>
                        <div
                            className='flex gap-2'
                            style={{
                                marginRight: `${
                                    dragPosition! / sliderWidth! < 0.5
                                        ? 60 *
                                          (1 - dragPosition! / sliderWidth!) *
                                          1.1
                                        : 30 * 1.1
                                }px`,
                            }}
                        >
                            <ChevronLeft
                                className=' w-4 h-6 text-white transition-all duration-200 ease-out'
                                style={{
                                    opacity:
                                        dragPosition && sliderWidth
                                            ? 1 - dragPosition / sliderWidth
                                            : 0.5,
                                }}
                            />
                            <ChevronLeft
                                className=' w-4 h-6 text-white transition-all duration-200 ease-out'
                                style={{
                                    opacity:
                                        dragPosition && sliderWidth
                                            ? 1 - dragPosition / sliderWidth
                                            : 0.5,
                                }}
                            />
                        </div>
                    </div>

                    <div className='flex flex-1/2 items-center justify-between'>
                        <div
                            className='flex gap-2'
                            style={{
                                marginLeft: `${
                                    dragPosition! / sliderWidth! > 0.5
                                        ? 60 *
                                          (dragPosition! / sliderWidth!) *
                                          1.1
                                        : 30 * 1.1
                                }px`,
                            }}
                        >
                            <ChevronRight
                                className='w-4 text-white transition-all duration-200 ease-out'
                                style={{
                                    opacity:
                                        dragPosition >= 0 && sliderWidth
                                            ? dragPosition / sliderWidth
                                            : 0.5,
                                }}
                            />
                            <ChevronRight
                                className='w-4 text-white transition-all duration-200 ease-out'
                                style={{
                                    opacity:
                                        dragPosition >= 0 && sliderWidth
                                            ? dragPosition / sliderWidth
                                            : 0.5,
                                }}
                            />
                        </div>
                        <div
                            className='text-white text-[11px] font-medium pointer-events-none xs:text-[13px] xs:font-semibold text-nowrap'
                            style={{
                                opacity:
                                    dragPosition >= 0 && sliderWidth
                                        ? dragPosition / sliderWidth
                                        : 0.5,
                            }}
                        >
                            Buy Now
                        </div>
                    </div>

                    <div
                        className='absolute w-[48px] h-[48px] flex items-center justify-center btn-bg rounded-full cursor-grab active:cursor-grabbing z-20 select-none'
                        style={{
                            left: `${dragPosition}px`,
                            transition: isDragging
                                ? 'none'
                                : 'all 0.2s ease-in-out',
                            // transform: isDragging ? "scale(1.1)" : "scale(1)",
                        }}
                        onMouseDown={handleMouseDown}
                        onTouchStart={handleTouchStart}
                    >
                        <Shirt className='w-6 h-6 text-black pointer-events-none' />
                    </div>

                    <div className='absolute inset-0 rounded-full transition-all duration-300' />
                </div>
            </div>

            {/* Instructions */}
            <div className='text-center text-gray-400 text-xs mt-2 relative'>
                Slide to choose
            </div>
        </div>
    );
}
