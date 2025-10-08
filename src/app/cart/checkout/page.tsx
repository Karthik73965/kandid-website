"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, MapPin, Loader2 } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import toast from "react-hot-toast";
import { getCookie } from "cookies-next";
import { CustomerAddress } from "@/types/models";

export default function StandardCheckoutPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [selectedPayment, setSelectedPayment] = useState<string>("cod");
    const [address, selectAddress] = useState<CustomerAddress | null>(null);
    const selectedAddress = getCookie("address_id"); // Placeholder for selected address ID
    const [isLoading, setIsLoading] = useState(false);
    // Get order type from URL query parameter type=REGULAR or type=GUEST
    const type = useSearchParams().get("type");
    console.log("Order Type:", type);

    const router = useRouter();
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    // Redirect if not authenticated
    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace(
                "/auth/login" +
                    `?callbackUrl=${encodeURIComponent(window.location.href)}`
            );
        } else if (isInitialized && isAuthenticated && token) {
            fetchAddress();
        }
    }, [isInitialized, isAuthenticated, token, router]);

    if (!isInitialized) {
        return (
            <div className='flex items-center justify-center h-screen text-white '>
                <Loader2 className='w-6 h-6 animate-spin mr-2' />
                Initializing...
            </div>
        );
    }

    if (!isAuthenticated) return null;

    const fetchAddress = async () => {
        try {
            const response = await fetch(
                `${backendUrl}/address/${selectedAddress}`,
                {
                    headers: { Authorization: `${token}` },
                }
            );

            if (response.ok) {
                const data = await response.json();
                selectAddress(data);
            }
        } catch (error) {
            console.error("Error fetching address:", error);
        }
    };

    const handlePayment = async () => {
        if (!address) {
            toast.error("Selected address not found");
            return;
        }

        setIsLoading(true);

        try {
            const checkoutData = {
                address: address,
                orderType: type,
                buynow: false,
                sku: "",
                quantity: 0,
            };

            const endpoint = `${backendUrl}/checkout/${selectedPayment}`;

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `${token}`,
                },
                body: JSON.stringify(checkoutData),
            });
            const data = await response.json();

            if (response.status === 302) {
                // Get redirect URL from response
                const redirectUrl = data?.location;

                if (selectedPayment === "cod" && type === "REGULAR") {
                    toast.success("Order placed successfully!", {
                        duration: 3000,
                    });
                    setTimeout(() => {
                        router.push("/orders");
                    }, 1500);
                } else {
                    // Redirect to payment gateway in a new tab
                    window.open(redirectUrl, "_blank");
                    setTimeout(() => {
                        router.push("/orders");
                    }, 1500);
                }
            } else {
                toast.error("Failed to process checkout");
            }
        } catch (error) {
            console.error("Error during checkout:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='min-h-screen  text-white'>
            {/* Header */}
            <header className='sticky top-0 z-50  border-b border-gray-800 px-4 py-3'>
                <div className='flex items-center'>
                    <button
                        onClick={() => router.back()}
                        className='text-white p-1 -ml-1 mr-3'
                    >
                        <ArrowLeft className='w-6 h-6' />
                    </button>
                    <h1 className='text-lg font-semibold'>
                        Choose Payment Option
                    </h1>
                </div>
            </header>

            <div className='px-4 py-6'>
                {/* Payment Options */}
                <div className='space-y-4 mb-6'>
                    {/* Cash on Delivery */}
                    <div
                        className={`border-2 rounded-lg p-4 ${
                            selectedPayment === "cod"
                                ? "border-white"
                                : "border-gray-600"
                        }`}
                    >
                        <label className='flex items-center space-x-3 cursor-pointer'>
                            <input
                                type='radio'
                                name='payment'
                                value='cod'
                                checked={selectedPayment === "cod"}
                                onChange={(e) =>
                                    setSelectedPayment(e.target.value)
                                }
                                className='sr-only'
                            />
                            <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center `}
                            >
                                <div
                                        className={`w-[10px] h-[10px] rounded-full  ${
                                            selectedPayment === "cod"
                                                ? "border-white bg-white"
                                                : "border-gray-400"
                                        }`}
                                    />
                            </div>
                            <div className='flex items-center space-x-3'>
                                <div className='w-8 h-8 bg-gray-700 rounded flex items-center justify-center'>
                                    <span className='text-white text-xs font-bold'>
                                        COD
                                    </span>
                                </div>
                                <div>
                                    <p className='font-medium text-white'>
                                        Cash on delivery
                                    </p>
                                    <p className='text-sm text-gray-400'>
                                        Cash and UPI accepted
                                    </p>
                                </div>
                            </div>
                        </label>
                    </div>

                    {/* UPI */}
                    <div
                        className={`border-2 rounded-lg p-4 ${
                            selectedPayment === "prepaid"
                                ? "border-white"
                                : "border-gray-600"
                        }`}
                    >
                        <label className='flex items-center space-x-3 cursor-pointer'>
                            <input
                                type='radio'
                                name='payment'
                                value='prepaid'
                                checked={selectedPayment === "prepaid"}
                                onChange={(e) =>
                                    setSelectedPayment(e.target.value)
                                }
                                className='sr-only'
                            />
                            <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center `}
                            >
                                <div
                                        className={`w-[10px] h-[10px] rounded-full  ${
                                            selectedPayment === "prepaid"
                                                ? "border-white bg-white"
                                                : "border-gray-400"
                                        }`}
                                    />
                            </div>
                            <div className='flex items-center space-x-3'>
                                <div className='w-8 h-8 bg-blue-600 rounded flex items-center justify-center'>
                                    <span className='text-white text-xs font-bold'>
                                        UPI
                                    </span>
                                </div>
                                <div>
                                    <p className='font-medium text-white'>
                                        UPI (Pay via app)
                                    </p>
                                </div>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Payment Button */}
                <button
                    onClick={handlePayment}
                    disabled={isLoading}
                    className='w-full btn-bg text-black py-4 rounded-lg font-semibold text-lg hover:bg-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center'
                >
                    {isLoading ? (
                        <>
                            <Loader2 className='w-5 h-5 animate-spin mr-2' />
                            Processing...
                        </>
                    ) : selectedPayment === "cod" ? (
                        type === "TRY_AND_BUY" ? (
                            "Pay ₹35 Booking Charge"
                        ) : (
                            "Place Order"
                        )
                    ) : (
                        "Pay Now"
                    )}
                </button>

                {type === "TRY_AND_BUY" && selectedPayment === "cod" && (
                    <div className='bg-blue-900 bg-opacity-30 border border-blue-600 rounded-lg p-4 mb-6 mt-2.5'>
                        <h3 className='text-white font-medium mb-2'>
                            Try & Buy Process
                        </h3>
                        <ul className='text-sm text-gray-300 space-y-1'>
                            <li>• Pay ₹35 booking charge online</li>
                            <li>• Try products at your doorstep</li>
                            <li>• Pay for items you keep via COD</li>
                            <li>• Return items you don&apos;t want</li>
                        </ul>
                    </div>
                )}

                {/* Address Display */}
                {address && (
                    <div className='border-t border-gray-700 pt-6 mt-6'>
                        <div className='flex items-start space-x-3'>
                            <MapPin className='w-5 h-5 text-yellow-400 mt-1' />
                            <div className='flex-1'>
                                <p className='text-white font-medium mb-1'>
                                    Delivering To {address.nickname}
                                </p>
                                <p className='text-sm text-gray-400 mb-3'>
                                    {address.line1}, {address.city},{" "}
                                    {address.state} - {address.postalCode}
                                </p>
                                <p className='text-sm text-white'>
                                    Phone: {address.phone}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
