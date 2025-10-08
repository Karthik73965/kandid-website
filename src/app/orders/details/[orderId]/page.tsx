'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Download, Loader2, CheckCircle, X } from 'lucide-react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import { CustomerOrder, OrderProduct } from '@/types/models';

const returnReasons = [
    'Defective product',
    'Damaged',
    'Change of mind',
    'Out of stock',
    'Incorrect item received',
];

export default function OrderDetailsPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [order, setOrder] = useState<CustomerOrder | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
    const [selectedItemId, setSelectedItemId] = useState<number>(0);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showFailureModal, setShowFailureModal] = useState(false);

    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const { token, isAuthenticated, isInitialized } = useSelector(
        (state: RootState) => state.auth
    );

    const orderId = params.orderId as string;
    const paymentStatus = searchParams.get('status');

    useEffect(() => {
        if (!isAuthenticated && isInitialized) {
            router.push('/auth/login');
        }

        if (isAuthenticated && isInitialized) {
            fetchOrderDetails();
        }

        // Handle payment status from URL
        if (paymentStatus === 'true') {
            setShowSuccessModal(true);
        } else if (paymentStatus === 'false') {
            setShowFailureModal(true);
        }
    }, [orderId, paymentStatus, isAuthenticated, isInitialized]);

    const fetchOrderDetails = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${backendUrl}/orders/${orderId}`, {
                headers: {
                    Authorization: `${token}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setOrder(data);
            } else if (response.status === 404) {
                toast.error('Order not found');
                router.push('/orders');
            } else {
                toast.error('Failed to load order details');
            }
        } catch (error) {
            console.error('Error fetching order details:', error);
            toast.error('Failed to load order details');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    const handleReturn = (itemId: number) => {
        setSelectedItemId(itemId);
        setShowReturnModal(true);
    };

    const handleReasonToggle = (reason: string) => {
        setSelectedReasons((prev) =>
            prev.includes(reason)
                ? prev.filter((r) => r !== reason)
                : [...prev, reason]
        );
    };

    const handleReturnSubmit = async () => {
        if (selectedReasons.length === 0) {
            toast.error('Please select at least one reason for return');
            return;
        }

        try {
            // API call to submit return request would go here
            toast.success('Return request submitted successfully!');
            setShowReturnModal(false);
            setSelectedReasons([]);
            setSelectedItemId(0);
            // Refresh order details
            fetchOrderDetails();
        } catch (error) {
            toast.error('Failed to submit return request. Please try again.');
        }
    };

    const handlePayNow = async () => {
        if (!order?.paymentLink) {
            toast.error('Payment link not available');
            return;
        }

        try {
            const response = await fetch(
                `${backendUrl}/orders/${orderId}/pay`,
                {
                    headers: {
                        Authorization: `${token}`,
                    },
                }
            );

            if (response.status === 302) {
                const redirectUrl =
                    response.headers.get('Location') || order.paymentLink;
                window.location.href = redirectUrl;
            } else {
                toast.error('Failed to initiate payment');
            }
        } catch (error) {
            console.error('Error initiating payment:', error);
            toast.error('Failed to initiate payment');
        }
    };

    const getReturnButtonText = (item: OrderProduct) => {
        if (item.returned) {
            return 'Return Processed';
        }
        return 'Return';
    };

    const getReturnButtonStyle = (item: OrderProduct) => {
        if (item.returned) {
            return 'bg-[#252525] text-white cursor-not-allowed';
        }
        return 'bg-[#252525] text-white hover:bg-gray-600';
    };

    const canReturn = (item: OrderProduct) => {
        return (
            order?.status === 'DELIVERED' &&
            !item.returned &&
            order.deliveredAt &&
            Date.now() - new Date(order.deliveredAt).getTime() <
                7 * 24 * 60 * 60 * 1000 // 7 days
        );
    };

    const formatAddress = (address: CustomerOrder) => {
        const parts = [
            address.line1,
            address.city,
            address.state,
            address.postalCode,
        ].filter(Boolean);
        return parts.join(', ');
    };

    if (isLoading) {
        return (
            <div className='min-h-screen bg-black text-white'>
                <header className='sticky top-0 z-50 border-b border-gray-800 px-4 py-3'>
                    <div className='flex items-center'>
                        <button
                            onClick={handleBack}
                            className='text-white p-1 -ml-1 mr-3'
                        >
                            <ArrowLeft className='w-6 h-6' />
                        </button>
                        <h1 className='text-lg font-semibold'>Order Details</h1>
                    </div>
                </header>

                <div className='flex items-center justify-center py-20'>
                    <Loader2 className='w-8 h-8 animate-spin mr-2' />
                    <span className='text-gray-400'>
                        Loading order details...
                    </span>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className='min-h-screen bg-black text-white flex items-center justify-center'>
                <div className='text-center'>
                    <h2 className='text-xl font-semibold mb-2'>
                        Order not found
                    </h2>
                    <button
                        onClick={() => router.push('/orders')}
                        className='btn-bg text-black px-6 py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors'
                    >
                        Back to Orders
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-black text-white'>
            {/* Header */}
            <header className='sticky top-0 z-50 border-b border-gray-800 px-4 py-3'>
                <div className='flex items-center'>
                    <button
                        onClick={handleBack}
                        className='text-white p-1 -ml-1 mr-3'
                    >
                        <ArrowLeft className='w-6 h-6' />
                    </button>
                    <h1 className='text-lg font-semibold'>Order Details</h1>
                </div>
            </header>

            <div className='py-6'>
                {/* Order Status */}
                <div className='mx-4 rounded-lg border border-gray-600'>
                    <div className='flex items-center rounded-t-md p-2 bg-[#2c2c2c] space-x-2'>
                        <div
                            className={`w-3 h-3 rounded-full ${
                                order.status === 'DELIVERED'
                                    ? 'bg-green-400'
                                    : 'bg-yellow-400'
                            }`}
                        />
                        <span
                            className={`font-semibold my-4 ${
                                order.status === 'DELIVERED'
                                    ? 'text-green-400'
                                    : 'text-yellow-400'
                            }`}
                        >
                            {order.status === 'DELIVERED'
                                ? 'Order Delivered'
                                : `Order ${order.status}`}
                        </span>
                    </div>

                    {/* Delivery Details */}
                    <div className='space-y-3 rounded-b-md bg-[#1E1E1E] p-2 text-sm'>
                        <div>
                            <div className='flex items-center space-x-2 mb-1'>
                                <div className='w-2 h-2 bg-white rounded-full' />
                                <span className='text-white font-medium'>
                                    Delivery Address
                                </span>
                            </div>
                            <p className='text-gray-300 ml-4'>
                                {formatAddress(order)}
                            </p>
                        </div>

                        {order.deliveryPartner && (
                            <div>
                                <div className='flex items-center space-x-2 mb-1'>
                                    <div className='w-2 h-2 bg-white rounded-full' />
                                    <span className='text-white font-medium'>
                                        Delivery Partner
                                    </span>
                                </div>
                                <p className='text-gray-300 ml-4'>
                                    {order.deliveryPartner.name} -{' '}
                                    {order.deliveryPartner.phone}
                                </p>
                            </div>
                        )}

                        {/* Pay Now Button for Pending Payments */}
                        {order.paymentStatus === 'PENDING' &&
                            order.paymentMethod === 'PREPAID' && (
                                <button
                                    onClick={handlePayNow}
                                    className='btn-bg mx-2 my-2 text-black px-4 py-2 rounded-lg font-semibold'
                                >
                                    Pay Now - ₹{order.billAmount}
                                </button>
                            )}

                        {/* Download Invoice */}
                        {order.status === 'DELIVERED' && (
                            <button className='btn-bg mx-2 my-2 text-black px-4 py-2 rounded-lg font-semibold flex items-center space-x-2'>
                                <Download className='w-4 h-4' />
                                <span>Download Invoice</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Product Items */}
                <div className='space-y-4 mt-5 px-4'>
                    {order.items.map((item) => (
                        <div
                            key={item.itemId}
                            className='flex items-center space-x-3 mb-4'
                        >
                            <img
                                src={
                                    item.visuals[0]?.dataURL ||
                                    '/placeholder.svg?height=64&width=64'
                                }
                                alt={item.name}
                                className='w-16 h-16 rounded-lg object-cover'
                            />
                            <div className='flex-1'>
                                <p className='font-medium text-white'>
                                    {item.brand}
                                </p>
                                <p className='text-sm text-gray-300'>
                                    {item.name}
                                </p>
                                <p className='text-sm text-gray-400'>
                                    ₹{item.pricePaid} • Color: {item.color}
                                </p>
                                {/* <div className='flex items-center space-x-2 mt-1'>
                                    <span className='text-xs btn-bg text-black px-2 py-1 rounded'>
                                        +4 Rating
                                    </span>
                                </div> */}
                            </div>

                            {/* Return Button */}
                            {order.status === 'DELIVERED' && (
                                <button
                                    onClick={() =>
                                        canReturn(item) &&
                                        handleReturn(item.itemId)
                                    }
                                    disabled={!canReturn(item)}
                                    className={`w-full py-2 rounded-lg font-semibold transition-colors ${getReturnButtonStyle(
                                        item
                                    )}`}
                                >
                                    {getReturnButtonText(item)}
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div className='mx-4 mt-6 bg-[#1E1E1E] rounded-lg p-4'>
                    <h3 className='font-semibold mb-4 text-white'>
                        Order Summary
                    </h3>
                    <div className='space-y-2 text-sm'>
                        <div className='flex justify-between'>
                            <span className='text-gray-400'>Order ID</span>
                            <span className='text-white'>{order.id}</span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='text-gray-400'>
                                Payment Method
                            </span>
                            <span className='text-white'>
                                {order.paymentMethod === 'CASH_ON_DELIVERY'
                                    ? 'Cash on Delivery'
                                    : 'Online Payment'}
                            </span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='text-gray-400'>
                                Payment Status
                            </span>
                            <span
                                className={`${
                                    order.paymentStatus === 'COMPLETED'
                                        ? 'text-green-400'
                                        : order.paymentStatus === 'FAILED'
                                        ? 'text-red-400'
                                        : 'text-yellow-400'
                                }`}
                            >
                                {order.paymentStatus}
                            </span>
                        </div>
                        <div className='border-t border-gray-700 pt-2 mt-2'>
                            <div className='flex justify-between font-semibold text-lg'>
                                <span className='text-white'>Total Amount</span>
                                <span className='text-white'>
                                    ₹{order.billAmount}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Return Modal */}
            {showReturnModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50'>
                    <div className='bg-[#1e1e1e] rounded-t-2xl w-full max-w-md p-6 animate-slide-up'>
                        <h3 className='text-lg font-semibold text-white mb-4'>
                            Reason for Return
                        </h3>
                        <p className='text-gray-400 text-sm mb-6'>
                            Pick a reason for returning the product
                        </p>

                        <div className='space-y-3 mb-6'>
                            {returnReasons.map((reason) => (
                                <button
                                    key={reason}
                                    onClick={() => handleReasonToggle(reason)}
                                    className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                                        selectedReasons.includes(reason)
                                            ? 'border-yellow-400 btn-bg bg-opacity-10 text-black'
                                            : 'border-gray-600 text-gray-300 hover:border-gray-500'
                                    }`}
                                >
                                    {reason}
                                </button>
                            ))}
                        </div>

                        <div className='flex space-x-3'>
                            <button
                                onClick={() => {
                                    setShowReturnModal(false);
                                    setSelectedReasons([]);
                                    setSelectedItemId(0);
                                }}
                                className='flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition-colors'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReturnSubmit}
                                disabled={selectedReasons.length === 0}
                                className='flex-1 btn-bg text-black py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                            >
                                Submit Return
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4'>
                    <div className='bg-[#1e1e1e] rounded-lg p-6 w-full max-w-sm text-center'>
                        <div className='w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4'>
                            <CheckCircle className='w-8 h-8 text-white' />
                        </div>
                        <h3 className='text-lg font-semibold text-white mb-2'>
                            Order Successful!
                        </h3>
                        <p className='text-gray-400 mb-6'>
                            Your payment was processed successfully.
                        </p>
                        <button
                            onClick={() => setShowSuccessModal(false)}
                            className='w-full btn-bg text-black py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors'
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}

            {/* Failure Modal */}
            {showFailureModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4'>
                    <div className='bg-[#1e1e1e] rounded-lg p-6 w-full max-w-sm text-center'>
                        <div className='w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4'>
                            <X className='w-8 h-8 text-white' />
                        </div>
                        <h3 className='text-lg font-semibold text-white mb-2'>
                            Payment Failed!
                        </h3>
                        <p className='text-gray-400 mb-6'>
                            Your payment could not be processed. Please try
                            again.
                        </p>
                        <div className='flex space-x-3'>
                            <button
                                onClick={() => setShowFailureModal(false)}
                                className='flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition-colors'
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    setShowFailureModal(false);
                                    handlePayNow();
                                }}
                                className='flex-1 btn-bg text-black py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors'
                            >
                                Retry Payment
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
