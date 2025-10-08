"use client";

import { RootState } from "@/store/store";
import { CartProduct } from "@/types/models";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function FloatingCart({ className }: { className?: string }) {
    const [cartItems, setCartItems] = useState<CartProduct[]>([]);
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated || !isInitialized || !token) return;
        fetchCartItems();
    }, [isAuthenticated, isInitialized, token]);

    const fetchCartItems = async () => {
        if (isAuthenticated && token) {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_BACKEND_URL}/cart`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: token,
                        },
                    }
                );
                if (response.ok) {
                    const data = await response.json();
                    setCartItems(data);
                }
            } catch (error) {
                console.error("Failed to fetch cart items:", error);
            }
        }
    };
    return (
        <div className={className}>
            {cartItems.length > 0 && (
                <>
                    <div
                        onClick={() => router.push("/cart")}
                        className='flex rounded-4xl bg-[#fff500] p-2 items-center justify-center cursor-pointer '
                    >
                        <div
                            className='flex relative h-10'
                            style={{
                                width: `${cartItems.length * 20 + 20}px`,
                                maxWidth: "80px",
                            }}
                        >
                            {cartItems.map((v, i) => {
                                if (i > 2) return null; // Limit to 3 items)
                                return (
                                    <img
                                        src={v.visuals[0]?.dataURL}
                                        alt=''
                                        key={i}
                                        style={{
                                            left: `${i * 20}px`,
                                            zIndex: i,
                                        }}
                                        className={`h-10 w-10 object-center object-cover rounded-full absolute top-0 border-[3px] border-white shadow-md `}
                                    />
                                );
                            })}
                        </div>
                        <div className='flex flex-col justify-center'>
                            <span className='text-[16px] text-nowrap font-medium text-gray-800 ml-2'>
                                View Cart
                            </span>
                            <span className='text-[12px] text-gray-700 font-medium ml-2'>
                                {cartItems.length} item
                                {cartItems.length > 1 ? "s" : ""}
                            </span>
                        </div>
                        <div className='flex items-center justify-center h-10 w-10 bg-[#F9DF03] rounded-full shadow-md ml-2 cursor-pointer'>
                            <ChevronRight className='text-gray-800' />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
