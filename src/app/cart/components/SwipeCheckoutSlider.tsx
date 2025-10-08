'use client';

import type React from 'react';

import { useState, useRef, useEffect } from 'react';

interface SwipeCheckoutSliderProps {
    onCheckout: () => void;
    amt: number;
}

export default function SwipeCheckoutSlider({
    onCheckout,
    amt,
}: SwipeCheckoutSliderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [dragPosition, setDragPosition] = useState(0);
    const [sliderWidth, setSliderWidth] = useState(0);
    const sliderRef = useRef<HTMLDivElement>(null);
    console.log(amt);
    useEffect(() => {
        if (sliderRef.current) {
            setSliderWidth(sliderRef.current.offsetWidth - 60); // 60px is button width
        }
    }, []);

    const handleStart = (clientX: number) => {
        setIsDragging(true);
    };

    const handleMove = (clientX: number) => {
        if (!isDragging) return;

        const rect = sliderRef.current?.getBoundingClientRect();
        if (!rect) return;

        const x = clientX - rect.left - 30; // 30px is half button width
        const newPosition = Math.max(0, Math.min(x, sliderWidth));
        setDragPosition(newPosition);
    };

    const handleEnd = () => {
        if (!isDragging) return;

        const threshold = sliderWidth * 0.8; // 80% threshold for checkout

        if (dragPosition > threshold) {
            // Completed checkout swipe
            onCheckout();
        } else {
            // Return to start
            setDragPosition(0);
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
    }, [isDragging, sliderWidth, dragPosition]);

    return (
        <div className='fixed bottom-0 left-0 right-0  p-4 z-50'>
            <div className='flex justify-center'>
                <div
                    ref={sliderRef}
                    className='relative btn-bg rounded-full h-12 flex items-center overflow-hidden w-full max-w-[400px] '
                >
                    {/* Background Text and Arrows */}
                    <div className='absolute inset-0 flex items-center justify-center'>
                        <div className='flex items-center space-x-2'>
                            <span className='text-black text-[14px] xs:text-lg font-semibold font-inter'>
                                Check out ₹{amt}
                            </span>
                        </div>
                    </div>

                    {/* Draggable Button */}
                    <div
                        className='absolute w-16  rounded-4xl cursor-grab active:cursor-grabbing z-20 transition-transform duration-200 ease-out select-none'
                        style={{
                            left: `${dragPosition + 4}px`,
                            transform: isDragging ? 'scale(1.1)' : 'scale(1)',
                        }}
                        onMouseDown={handleMouseDown}
                        onTouchStart={handleTouchStart}
                    >
                        {/* Arrow Icons */}
                        <div className=''>
                            <span className='w-16 h-14'>
                                <img
                                    src='checkOut.svg'
                                    alt=''
                                />
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
