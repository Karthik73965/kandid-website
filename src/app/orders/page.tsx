"use client";

import { useState, useEffect } from "react";
import {
    ArrowLeft,
    Truck,
    X,
    CheckCircle,
    AlertCircle,
    Star,
    Headset,
    Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import toast, { Toaster } from "react-hot-toast";
import RatingModal from "../components//RatingModal";
import { CustomerAddress, CustomerOrder, OrderProduct } from "@/types/models";

export default function OrdersPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [orders, setOrders] = useState<CustomerOrder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showRatingModal, setShowRatingModal] = useState<string | null>(null);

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
            fetchOrders();
        }
    }, [isInitialized, isAuthenticated, token, router]);

    if (!isInitialized) {
        return (
            <div className='flex items-center justify-center h-screen text-white bg-black'>
                <Loader2 className='w-6 h-6 animate-spin mr-2' />
                Initializing...
            </div>
        );
    }

    if (!isAuthenticated) return null;

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${backendUrl}/orders`, {
                headers: {
                    Authorization: `${token}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setOrders(Array.isArray(data) ? data : []);
            } else if (response.status === 404) {
                setOrders([]);
            } else {
                toast.error("Failed to load orders");
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            toast.error("Failed to load orders");
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    const handleOrderClick = (order: CustomerOrder) => {
        const now = new Date();
        const createdDate = new Date(order.created);

        // Calculate time difference in milliseconds
        const diffMs = now.getTime() - createdDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (diffDays <= 1) {
            router.push(`/orders/tracking/${order.id}`);
        } else {
            router.push(`/orders/details/${order.id}`);
        }
    };

    const handleRateOrder = (orderId: string) => {
        setShowRatingModal(orderId);
    };

    const handleRatingSubmit = (
        orderId: string,
        rating: number,
        feedback: string
    ) => {
        // Update order as rated locally
        setOrders((prev) =>
            prev.map((order) =>
                order.id === orderId ? { ...order, isRated: true } : order
            )
        );
        setShowRatingModal(null);
        toast.success("Thank you for your rating!");
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "PACKED":
            case "SHIPPED":
                return (
                    <img src='/icons/truck-y.png' alt='' className='w-5 h-5' />
                );
            case "DELIVERED":
                return <CheckCircle className='w-5 h-5 text-green-400' />;
            case "CANCELLED":
                return <X className='w-5 h-5 text-red-400' />;
            case "PENDING":
                if (
                    orders.find((o) => o.id === status)?.paymentStatus ===
                    "FAILED"
                ) {
                    return <AlertCircle className='w-5 h-5 text-red-400' />;
                }
                return <Truck className='w-5 h-5 text-yellow-400' />;
            default:
                return <Truck className='w-5 h-5 text-yellow-400' />;
        }
    };

    const getStatusText = (order: CustomerOrder) => {
        if (order.paymentStatus === "FAILED") {
            return "Payment Failed";
        }

        switch (order.status) {
            case "PENDING":
                return "Order Pending";
            case "PACKED":
                return "Order Status : Packed";
            case "DELIVERED":
                return "Order Delivered";
            case "CANCELLED":
                return "Order Cancelled";
            case "ON_THE_WAY":
                return "Order Shipped";
            case "PENDING":
                return "Order Pending";
            default:
                return "Order Status";
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    if (isLoading) {
        return (
            <div className='min-h-screen bg-black text-white'>
                <header className='sticky top-0 z-50 px-4 py-3'>
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center'>
                            <button
                                onClick={handleBack}
                                className='text-white p-1 -ml-1 mr-3'
                            >
                                <ArrowLeft className='w-6 h-6' />
                            </button>
                            <h1 className='text-lg font-semibold'>My Orders</h1>
                        </div>
                        <button className='flex items-center font-bold space-x-2 bg-white text-black px-3 py-1 rounded-md'>
                            <Headset className='w-4 h-4' />
                            <span className='text-sm'>Help</span>
                        </button>
                    </div>
                </header>

                <div className='flex items-center justify-center py-20'>
                    <Loader2 className='w-8 h-8 animate-spin mr-2' />
                    <span className='text-gray-400'>
                        Loading your orders...
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-black text-white'>
            {/* Header */}
            <header className='sticky top-0 z-50 px-4 py-3'>
                <div className='flex items-center justify-between'>
                    <div className='flex items-center'>
                        <button
                            onClick={handleBack}
                            className='text-white p-1 -ml-1 mr-3'
                        >
                            <ArrowLeft className='w-6 h-6' />
                        </button>
                        <h1 className='text-lg font-semibold'>My Orders</h1>
                    </div>
                    <button className='flex items-center font-bold space-x-2 bg-white text-black px-3 py-1 rounded-md'>
                        <Headset className='w-4 h-4' />
                        <span className='text-sm'>Help</span>
                    </button>
                </div>
            </header>

            {/* Orders List */}
            <div className='px-4 py-6'>
                {orders.length === 0 ? (
                    <div className='text-center py-20'>
                        <div className='w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4 mx-auto'>
                            <Truck className='w-10 h-10 text-gray-600' />
                        </div>
                        <h2 className='text-xl font-semibold mb-2'>
                            No orders yet
                        </h2>
                        <p className='text-gray-400 mb-6'>
                            Your orders will appear here once you make a
                            purchase
                        </p>
                        <button
                            onClick={() => router.push("/")}
                            className='btn-bg text-black px-6 py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors'
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className='space-y-4'>
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                onClick={() => handleOrderClick(order)}
                                className='bg-[#1E1E1E] rounded-lg border border-gray-700 cursor-pointer hover:border-gray-600 transition-colors p-4'
                            >
                                {/* Order Status */}
                                <div className='flex items-center justify-between mb-3'>
                                    <div className='flex items-center space-x-2'>
                                        {getStatusIcon(order.status)}
                                        <span className='font-semibold'>
                                            {" "}
                                            Order Status : {order.status}
                                        </span>
                                    </div>
                                    {order.items[0] && (
                                        <img
                                            src={
                                                order.items[0].visuals[0]
                                                    ?.dataURL ||
                                                "/placeholder.svg?height=40&width=40"
                                            }
                                            alt={order.items[0].name}
                                            className='w-10 h-10 rounded-lg object-cover'
                                        />
                                    )}
                                </div>

                                {/* Order Details */}
                                <div className='text-gray-300 text-sm mb-3'>
                                    {order.items.length} Item
                                    {order.items.length > 1 ? "s" : ""} • ₹
                                    {order.billAmount} •{" "}
                                    {formatDate(order.created)}
                                </div>

                                {/* Payment Failed Reason */}
                                {order.paymentStatus === "FAILED" && (
                                    <div className='bg-[#4F4F4F] rounded px-3 py-2 mb-3'>
                                        <span className='text-gray-300 text-sm'>
                                            Reason: Payment processing failed
                                        </span>
                                    </div>
                                )}

                                {/* Rate Order Button */}
                                {/*  */}
                                {/* {order.status === "DELIVERED" && !order?.isRated && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRateOrder(order.id)
                    }}
                    className="w-full bg-[#4f4f4f] text-white py-2 rounded-lg text-sm transition-colors flex items-center justify-between hover:bg-[#5f5f5f]"
                  >
                    <span>Rate this order</span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
                      ))}
                    </div>
                  </button>
                )} */}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Rating Modal */}
            {showRatingModal && (
                <RatingModal
                    orderId={showRatingModal}
                    onSubmit={handleRatingSubmit}
                    onClose={() => setShowRatingModal(null)}
                />
            )}
        </div>
    );
}
