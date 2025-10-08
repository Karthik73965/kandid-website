"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import toast, { Toaster } from "react-hot-toast";
import { CustomerAddress } from "@/types/models";
import { deleteCookie } from "cookies-next";

export default function AddressesPage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showRemoveModal, setShowRemoveModal] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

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
            fetchAddresses();
        }
    }, [isInitialized, isAuthenticated, token, router]);

    if (!isInitialized) {
        return (
            <div className='flex items-center justify-center h-screen text-white'>
                <Loader2 className='w-6 h-6 animate-spin mr-2' />
                Initializing...
            </div>
        );
    }

    if (!isAuthenticated) return null;

    const fetchAddresses = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${backendUrl}/address`, {
                headers: {
                    Authorization: `${token}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setAddresses(Array.isArray(data) ? data : []);
            } else if (response.status === 404) {
                setAddresses([]);
            } else {
                toast.error("Failed to load addresses");
            }
        } catch (error) {
            console.error("Error fetching addresses:", error);
            toast.error("Failed to load addresses");
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    const handleAddAddress = () => {
        router.push("/address/add");
    };

    const handleEditAddress = (addressId: number) => {
        router.push(`/address/edit?id=${addressId}`);
    };

    const handleRemoveAddress = (addressId: number) => {
        setShowRemoveModal(addressId);
    };

    const confirmRemoveAddress = async (addressId: number) => {
        setIsDeleting(true);
        try {
            const response = await fetch(`${backendUrl}/address/delete`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `${token}`,
                },
                body: JSON.stringify({ id: addressId }),
            });

            if (response.ok) {
                setAddresses((prev) =>
                    prev.filter((addr) => addr.id !== addressId)
                );
                deleteCookie("address_id");
                toast.success("Address removed successfully!");
            } else {
                toast.error("Failed to remove address");
            }
        } catch (error) {
            console.error("Error removing address:", error);
            toast.error("Failed to remove address");
        } finally {
            setIsDeleting(false);
            setShowRemoveModal(null);
        }
    };

    const formatAddress = (address: CustomerAddress) => {
        const parts = [
            address.line1,
            address.city,
            address.state,
            address.country,
            address.postalCode,
        ].filter(Boolean);
        return parts.join(", ");
    };

    if (isLoading) {
        return (
            <div className='flex items-center justify-center h-screen text-white'>
                <Loader2 className='w-8 h-8 animate-spin mr-2' />
                Loading addresses...
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-black text-white'>
            {/* Header */}
            <header className='sticky top-0 z-50 bg-black border-b border-gray-800 px-4 py-3'>
                <div className='flex items-center'>
                    <button
                        onClick={handleBack}
                        className='text-white p-1 -ml-1 mr-3'
                    >
                        <ArrowLeft className='w-6 h-6' />
                    </button>
                    <h1 className='text-lg font-semibold'>Addresses</h1>
                </div>
            </header>

            {/* Content */}
            <div className='px-4 py-6'>
                {/* Add Address Button */}
                <button
                    onClick={handleAddAddress}
                    className='w-full flex items-center justify-start pl-10 bg-[#1E1E1EEE] space-x-2 py-4 text-green-500 rounded-lg mb-6 hover:text-white hover:bg-green-500 hover:bg-opacity-10 transition-colors'
                >
                    <Plus className='w-5 h-5' />
                    <span className='font-semibold'>Add Address</span>
                </button>

                {/* Address List */}
                {addresses.length === 0 ? (
                    <div className='text-center py-12'>
                        <p className='text-gray-400 text-lg'>
                            No addresses found
                        </p>
                        <p className='text-gray-500 text-sm mt-2'>
                            Add your first address to get started
                        </p>
                    </div>
                ) : (
                    <div className='space-y-4'>
                        {addresses.map((address) => (
                            <div key={address.id}>
                                <div className='bg-[#1E1E1EEE] rounded-lg p-4 border border-gray-700'>
                                    {/* Address Type */}
                                    <div className='flex items-center justify-between mb-3'>
                                        <h3 className='text-lg font-semibold text-white'>
                                            {address.nickname || "Address"}
                                        </h3>
                                    </div>

                                    {/* Address Details */}
                                    <p className='text-gray-300 text-sm leading-relaxed mb-2'>
                                        {formatAddress(address)}
                                    </p>
                                    <p className='text-gray-400 text-xs'>
                                        Phone: {address.phone}
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className='flex space-x-3 px-3 mt-3'>
                                    <button
                                        onClick={() =>
                                            handleEditAddress(address.id!)
                                        }
                                        className='btn-bg text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition-colors'
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleRemoveAddress(address.id!)
                                        }
                                        className='bg-gray-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-500 transition-colors'
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Remove Confirmation Modal */}
            {showRemoveModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4'>
                    <div className='bg-gray-800 rounded-lg p-6 w-full max-w-sm'>
                        <h3 className='text-lg font-semibold text-white mb-4'>
                            Remove Address
                        </h3>
                        <p className='text-gray-300 mb-6'>
                            Are you sure you want to remove this address? This
                            action cannot be undone.
                        </p>
                        <div className='flex space-x-3'>
                            <button
                                onClick={() => setShowRemoveModal(null)}
                                disabled={isDeleting}
                                className='flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-500 transition-colors disabled:opacity-50'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() =>
                                    confirmRemoveAddress(showRemoveModal)
                                }
                                disabled={isDeleting}
                                className='flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center justify-center'
                            >
                                {isDeleting && (
                                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                )}
                                {isDeleting ? "Removing..." : "Remove"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
