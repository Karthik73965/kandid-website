'use client';

import { useState, useEffect } from 'react';
import { MapPin, Headset, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import { CustomerOrder } from '@/types/models';

const cancelReasons = [
    'Changed my mind',
    'Found better price elsewhere',
    'Ordered by mistake',
    'Delivery taking too long',
    'Others',
];

export default function OrderTrackingPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [order, setOrder] = useState<CustomerOrder | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [timeLeft, setTimeLeft] = useState(0);

    const router = useRouter();
    const params = useParams();
    const { token, isAuthenticated, isInitialized } = useSelector(
        (state: RootState) => state.auth
    );

    const orderId = params.orderId as string;

    useEffect(() => {
        if (!isAuthenticated && !isInitialized) return;
        if (!isAuthenticated && isInitialized) {
            router.push('/auth/login');
        }
        if (orderId) {
            fetchOrderDetails();
        }
    }, [orderId, isAuthenticated, isInitialized]);

    useEffect(() => {
        if (order) {
            // Calculate time left for cancellation (5 minutes from order date)
            const cancelDeadline =
                new Date(order.created).getTime() + 5 * 60 * 1000;
            const now = Date.now();
            const remaining = Math.max(0, cancelDeadline - now);
            setTimeLeft(remaining);

            if (remaining > 0) {
                const timer = setInterval(() => {
                    const newRemaining = Math.max(
                        0,
                        cancelDeadline - Date.now()
                    );
                    setTimeLeft(newRemaining);
                }, 1000);

                return () => clearInterval(timer);
            }
        }
    }, [order]);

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

    const handleCancelOrder = () => {
        setShowCancelModal(true);
    };

    const confirmCancelOrder = async () => {
        if (!cancelReason.trim()) {
            toast.error('Please select a reason for cancellation');
            return;
        }

        if (isAuthenticated && token)
            try {
                // API call to cancel order would go here
                const response = await fetch(
                    `${backendUrl}/orders/${orderId}/cancel`,
                    {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `${token}`,
                        },
                    }
                );
                if (!response.ok) {
                    throw new Error('Failed to cancel order');
                }
                toast.success('Order cancelled successfully!');
                router.push('/orders');
            } catch (error) {
                toast.error('Failed to cancel order. Please try again.');
            }
    };

    const handlePayNow = async () => {
        // if (!order?.paymentLink) {
        //   toast.error("Payment link not available");
        //   return;
        // }

        try {
            const response = await fetch(
                `${backendUrl}/orders/${orderId}/pay?`,
                {
                    headers: {
                        Authorization: `${token}`,
                    },
                }
            );

            if (response.status === 302) {
                const data = await response.json();
                console.log(data);
                window.location.href = data.location;
            } else {
                toast.error('Failed to initiate payment');
            }
        } catch (error) {
            console.error('Error initiating payment:', error);
            toast.error('Failed to initiate payment');
        }
    };

    const getStatusSteps = () => {
        const steps = [
            {
                key: 'PLACED',
                label: 'Placed',
                completed:
                    order?.status === 'PLACED' ||
                    order?.status === 'RECEIVED' ||
                    order?.status === 'PACKED' ||
                    order?.status === 'ON_THE_WAY' ||
                    order?.status === 'DELIVERED',
                active: order?.status === 'PENDING',
            },
            {
                key: 'RECEIVED',
                label: 'Received',
                completed:
                    order?.status === 'RECEIVED' ||
                    order?.status === 'PACKED' ||
                    order?.status === 'ON_THE_WAY' ||
                    order?.status === 'DELIVERED',
            },
            {
                key: 'PACKED',
                label: 'Packed',
                completed:
                    order?.status === 'PACKED' ||
                    order?.status === 'ON_THE_WAY' ||
                    order?.status === 'DELIVERED',
                active: order?.status === 'PACKED',
            },
            {
                key: 'ON_THE_WAY',
                label: 'On the way',
                completed: order?.status === 'DELIVERED',
                active: order?.status === 'ON_THE_WAY',
            },
            {
                key: 'DELIVERED',
                label: 'Delivered',
                completed: order?.status === 'DELIVERED',
                active: order?.status === 'DELIVERED',
            },
        ];
        return steps;
    };

    const formatTime = (ms: number) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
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
            <div className='min-h-screen  text-white'>
                <div className='my-5 px-5 flex justify-between'>
                    <div></div>
                    <div>
                        <button className='flex items-center font-bold space-x-2 bg-white text-black px-3 py-1 rounded-md'>
                            <Headset className='w-4 h-4' />
                            <span className='text-sm'>Help</span>
                        </button>
                    </div>
                </div>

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
            <div className='min-h-screen  text-white flex items-center justify-center'>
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
        <div className='min-h-screen  text-white'>
            <div className='my-5 px-5 flex justify-between'>
                <div></div>
                <div>
                    <button className='flex items-center font-bold space-x-2 bg-white text-black px-3 py-1 rounded-md'>
                        <Headset className='w-4 h-4' />
                        <span className='text-sm'>Help</span>
                    </button>
                </div>
            </div>

            <img
                src='/order.svg'
                alt=''
            />

            <div className='px-4 py-6'>
                {/* Order Status Header */}
                <div className='mb-6'>
                    <h2 className='text-xl font-bold text-center mb-4'>
                        {order.isCancelled ? (
                            'Your Order has been cancelled'
                        ) : (
                            <>
                                {order.status === 'PACKED' &&
                                    'Your Order is Getting Packed!'}
                                {order.status === 'ON_THE_WAY' &&
                                    'Your Order is On the Way!'}
                                {order.status === 'DELIVERED' &&
                                    'Your Order is Delivered!'}
                                {order.status === 'PENDING' &&
                                    'Your Order is Being Processed!'}
                            </>
                        )}
                    </h2>

                    <div className='flex items-start space-x-2 mb-3 border-[0.5px] border-gray-800 py-4 rounded-md px-2'>
                        <MapPin className='w-4 h-4 text-yellow-400 mt-1' />
                        <div>
                            <span className='text-sm text-white font-medium'>
                                Delivering To {order.nickname}
                            </span>
                            <div className='text-xs text-gray-400 mt-1'>
                                {formatAddress(order)}
                            </div>
                            <div className='flex items-center justify-between mt-2'>
                                <span className='text-sm text-white'>
                                    Mobile: {order.phone}
                                </span>
                                {/* <button className="text-sm underline">Change</button> */}
                            </div>
                        </div>
                    </div>
                </div>

                {!order.isCancelled && (
                    <>
                        {/* Pay Online Banner */}
                        {order.paymentStatus !== 'COMPLETED' && (
                            <div className='bg-[#1E1E1E] border-gray-800 rounded-lg p-4 mb-6 flex items-center justify-between'>
                                <div>
                                    <h3 className='font-semibold mb-1 text-white'>
                                        Pay online for your order
                                    </h3>
                                    <p className='text-sm text-gray-400'>
                                        ₹{order.billAmount}
                                    </p>
                                </div>
                                <button
                                    onClick={handlePayNow}
                                    className='btn-bg text-black px-6 py-2 rounded-lg font-semibold'
                                >
                                    Pay now
                                </button>
                            </div>
                        )}

                        {/* Delivery Person Info */}
                        {order.deliveryPartner &&
                            order.status === 'ON_THE_WAY' && (
                                <div className='mb-6 border border-gray-800 rounded-md bg-[#1e1e1e] px-2 py-4'>
                                    <div className='flex items-center space-x-3 mb-2'>
                                        <div className='w-8 h-8 rounded-full btn-bg flex items-center justify-center'>
                                            <span className='text-black text-sm font-bold'>
                                                {order.deliveryPartner.name.charAt(
                                                    0
                                                )}
                                            </span>
                                        </div>
                                        <div>
                                            <p className='font-semibold text-white'>
                                                {order.deliveryPartner.name} is
                                                on the way to deliver your order
                                            </p>
                                            <p className='text-sm text-gray-400'>
                                                {order.deliveryPartner.phone}
                                            </p>
                                        </div>
                                    </div>
                                    <p className='text-sm text-gray-400'>
                                        Estimated Delivery Time: Soon
                                    </p>
                                </div>
                            )}

                        {/* Order Status Stepper */}
                        <div className='mb-6'>
                            <h3 className='font-semibold mb-4 text-white'>
                                Order Status
                            </h3>
                            <div className='flex items-center justify-between relative'>
                                {/* Progress Line */}
                                <div className='absolute top-4 left-4 right-4 h-0.5 bg-gray-600'>
                                    <div
                                        className='h-full bg-green-400 transition-all duration-500'
                                        style={{
                                            width: `${
                                                (getStatusSteps().filter(
                                                    (step) =>
                                                        step.active ||
                                                        step.completed
                                                ).length -
                                                    1) *
                                                25
                                            }%`,
                                        }}
                                    />
                                </div>

                                {getStatusSteps().map((step, index) => (
                                    <div
                                        key={step.key + index}
                                        className='flex flex-col items-center relative z-10'
                                    >
                                        <div
                                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center mb-2 ${
                                                step.completed
                                                    ? 'bg-green-400 border-green-400'
                                                    : step.active
                                                    ? 'btn-bg border-yellow-400'
                                                    : 'bg-gray-600 border-gray-600'
                                            }`}
                                        >
                                            {step.completed && (
                                                <svg
                                                    className='w-4 h-4 text-white'
                                                    fill='currentColor'
                                                    viewBox='0 0 20 20'
                                                >
                                                    <path
                                                        fillRule='evenodd'
                                                        d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                                                        clipRule='evenodd'
                                                    />
                                                </svg>
                                            )}
                                        </div>
                                        <span
                                            className={`text-xs text-center ${
                                                step.completed || step.active
                                                    ? 'text-white'
                                                    : 'text-gray-400'
                                            }`}
                                        >
                                            {step.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Cancel Order */}
                        {timeLeft > 0 &&
                            order.status !== 'DELIVERED' &&
                            order.status !== 'CANCELLED' && (
                                <div className='mb-6'>
                                    <div className='flex items-center border-[0.5px] border-gray-800 py-3 px-2 bg-[#1e1e1e] justify-between'>
                                        <div>
                                            <h3 className='font-semibold text-white'>
                                                Cancel Your Order
                                            </h3>
                                            <p className='text-sm text-gray-400'>
                                                You have {formatTime(timeLeft)}{' '}
                                                to cancel this order
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleCancelOrder}
                                            className='bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-500 transition-colors'
                                        >
                                            Cancel Order
                                        </button>
                                    </div>
                                </div>
                            )}
                    </>
                )}

                {/* Order Summary */}
                <div className='mb-6'>
                    <h3 className='font-semibold mb-4 text-white'>
                        Order Summary
                    </h3>
                    <div className='text-sm text-gray-400 mb-4'>
                        Order Id: {order.id}
                    </div>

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
                        </div>
                    ))}
                </div>

                {/* Billing Summary */}
                <div className='bg-[#1e1e1e] rounded-lg p-4'>
                    <div className='mt-3 bg-[#1e1e1e] border border-dashed border-green-400 rounded-md px-4 py-2 mb-5'>
                        <p className='text-green-400 flex justify-between'>
                            Your Total savings:{' '}
                            <div>
                                ₹
                                {order.items.reduce(
                                    (sum, item) =>
                                        sum + (item.mrp - item.pricePaid),
                                    0
                                )}
                            </div>
                        </p>
                    </div>
                    <h3 className='font-semibold mb-4 text-white'>
                        Billing Summary
                    </h3>
                    <div className='space-y-2 text-sm'>
                        <div className='flex justify-between'>
                            <span className='text-gray-400'>Subtotal</span>
                            <span className='text-white'>
                                ₹{order.billAmount}
                            </span>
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
                        <div className='border-t border-gray-700 pt-2 mt-2'>
                            <div className='flex justify-between font-semibold text-lg'>
                                <span className='text-white'>Total</span>
                                <span className='text-white'>
                                    ₹{order.billAmount}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Cancel Order Modal */}
            {showCancelModal && (
                <div className='fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 px-4'>
                    <div className='bg-gray-800 rounded-lg p-6 w-full max-w-sm'>
                        <h3 className='text-lg font-semibold text-white mb-4'>
                            Cancel Order
                        </h3>
                        <p className='text-gray-300 mb-4'>
                            Please select a reason for cancellation:
                        </p>

                        <div className='space-y-3 mb-6'>
                            {cancelReasons.map((reason) => (
                                <label
                                    key={reason}
                                    className='flex items-center cursor-pointer'
                                >
                                    <input
                                        type='radio'
                                        name='cancelReason'
                                        value={reason}
                                        checked={cancelReason === reason}
                                        onChange={(e) =>
                                            setCancelReason(e.target.value)
                                        }
                                        className='sr-only'
                                    />
                                    <div
                                        className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                                            cancelReason === reason
                                                ? 'border-red-400 bg-red-400'
                                                : 'border-gray-400'
                                        }`}
                                    >
                                        {cancelReason === reason && (
                                            <div className='w-2 h-2 rounded-full bg-white' />
                                        )}
                                    </div>
                                    <span className='text-white text-sm'>
                                        {reason}
                                    </span>
                                </label>
                            ))}
                        </div>

                        <div className='flex space-x-3'>
                            <button
                                onClick={() => setShowCancelModal(false)}
                                className='flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition-colors'
                            >
                                Keep Order
                            </button>
                            <button
                                onClick={confirmCancelOrder}
                                className='flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-500 transition-colors'
                            >
                                Cancel Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
