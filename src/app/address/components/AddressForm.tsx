'use client';

import { useState, useEffect, use } from 'react';
import { ArrowLeft, LocateFixed, MapPin, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import toast, { Toaster } from 'react-hot-toast';
import { CustomerAddress } from '@/types/models';
import MapComponent from '@/components/Map';
import { setCookie } from 'cookies-next';

export default function AddressForm({
    edit,
    addressId,
}: {
    edit: boolean;
    addressId: string | null;
}) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

    const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Others'>(
        'Home'
    );

    const [formData, setFormData] = useState<CustomerAddress>({
        customerName: '',
        line1: '',
        city: '',
        state: '',
        country: 'India',
        postalCode: '',
        nickname: 'Home',
        phone: '',
        latitude: 26.87168,
        longitude: 80.92711,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(edit);
    const router = useRouter();
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    // Redirect if not authenticated
    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace(
                '/auth/login' +
                    `?callbackUrl=${encodeURIComponent(window.location.href)}`
            );
        } else if (
            isInitialized &&
            isAuthenticated &&
            token &&
            addressId &&
            edit
        ) {
            fetchAddress(addressId);
        }
    }, [isInitialized, isAuthenticated, router]);

    if (!isInitialized) {
        return (
            <div className='flex items-center justify-center h-screen text-white'>
                <Loader2 className='w-6 h-6 animate-spin mr-2' />
                Initializing...
            </div>
        );
    }

    if (!isAuthenticated) return null;

    const fetchAddress = async (id: string) => {
        setIsLoadingData(true);
        try {
            const response = await fetch(`${backendUrl}/address/${id}`, {
                headers: {
                    Authorization: `${token}`,
                },
            });

            if (response.ok) {
                const data: CustomerAddress = await response.json();
                setFormData(data);
                if (data.nickname === 'Home' || data.nickname === 'Work') {
                    setAddressType(data.nickname);
                } else setAddressType('Others');
            } else if (response.status === 404) {
                toast.error('Address not found');
                router.push('/address');
            } else {
                toast.error('Failed to load address');
            }
        } catch (error) {
            console.error('Error fetching address:', error);
            toast.error('Failed to load address');
        } finally {
            setIsLoadingData(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    const handleInputChange = (
        field: keyof CustomerAddress,
        value: string | number
    ) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleUseCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;

                    setFormData((prev) => ({
                        ...prev,
                        latitude,
                        longitude,
                    }));
                    toast.success(
                        `Location detected: ${latitude.toFixed(
                            6
                        )}, ${longitude.toFixed(6)}`
                    );
                },
                (error) => {
                    toast.error(
                        'Unable to get current location. Please enable location services.'
                    );
                }
            );
        } else {
            toast.error('Geolocation is not supported by this browser.');
        }
    };

    const handleSave = async () => {
        if (
            !formData.line1 ||
            !formData.city ||
            !formData.state ||
            !formData.postalCode ||
            !formData.phone
        ) {
            toast.error('Please fill in all required fields.');
            return;
        }

        if (addressType === 'Others' && !formData.nickname) {
            toast.error('Please provide a nickname for the address.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${backendUrl}/address/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `${token}`,
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                toast.success('Address saved successfully!');
                router.back();
                response.json().then((data) => {
                    console.log('Saved address:', data);
                    setCookie('address_id', data.id);
                });
            } else {
                toast.error('Failed to save address. Please try again.');
            }
        } catch (error) {
            console.error('Error saving address:', error);
            toast.error('Failed to save address. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoadingData) {
        return (
            <div className='flex items-center justify-center h-screen text-white'>
                <Loader2 className='w-8 h-8 animate-spin mr-2' />
                Loading address...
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
                    <h1 className='text-lg font-semibold'>Add Address</h1>
                </div>
            </header>

            {/* Map Section */}
            <div className='relative h-64 bg-gray-700'>
                <MapComponent
                    center={formData}
                    setCenter={setFormData}
                />

                <div className='absolute bottom-4 left-1/2 transform -translate-x-1/2'>
                    <button
                        onClick={handleUseCurrentLocation}
                        className='btn-bg text-black px-4 py-2 rounded-full font-semibold flex items-center space-x-2 shadow-lg hover:bg-yellow-500 transition-colors'
                    >
                        <span>Use current location</span>
                        <LocateFixed className='w-4 h-4' />
                    </button>
                </div>
            </div>

            {/* Form Section */}
            <div className='px-4 py-6 mx-5'>
                <h2 className='text-lg font-semibold mb-6 border-b border-gray-700 pb-2'>
                    Add location details:
                </h2>

                <div className='space-y-6'>
                    {/* Customer Name */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-2'>
                            Name *
                        </label>
                        <input
                            type='text'
                            value={formData.customerName}
                            onChange={(e) =>
                                handleInputChange(
                                    'customerName',
                                    e.target.value
                                )
                            }
                            className='w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                            placeholder='Enter your name'
                        />
                    </div>

                    {/* Address Line  */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-2'>
                            Address *
                        </label>
                        <input
                            type='text'
                            value={formData.line1}
                            onChange={(e) =>
                                handleInputChange('line1', e.target.value)
                            }
                            className='w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                            placeholder='Enter address '
                        />
                    </div>

                    {/* City */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-2'>
                            City *
                        </label>
                        <input
                            type='text'
                            value={formData.city}
                            onChange={(e) =>
                                handleInputChange('city', e.target.value)
                            }
                            className='w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                            placeholder='Enter city'
                        />
                    </div>

                    {/* State */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-2'>
                            State *
                        </label>
                        <input
                            type='text'
                            value={formData.state}
                            onChange={(e) =>
                                handleInputChange('state', e.target.value)
                            }
                            className='w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                            placeholder='Enter state'
                        />
                    </div>

                    {/* Postal Code */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-2'>
                            Postal Code *
                        </label>
                        <input
                            type='text'
                            value={formData.postalCode}
                            onChange={(e) =>
                                handleInputChange('postalCode', e.target.value)
                            }
                            className='w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                            placeholder='Enter postal code'
                        />
                    </div>

                    {/* Phone */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-2'>
                            Phone Number *
                        </label>
                        <input
                            type='tel'
                            value={formData.phone}
                            onChange={(e) =>
                                handleInputChange('phone', e.target.value)
                            }
                            className='w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                            placeholder='Enter phone number'
                        />
                    </div>

                    {/* Nickname */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-3'>
                            Address Type
                        </label>
                        <div className='flex space-x-6'>
                            {(['Home', 'Work', 'Others'] as const).map(
                                (type) => (
                                    <label
                                        key={type}
                                        className='flex items-center cursor-pointer'
                                    >
                                        <input
                                            type='radio'
                                            name='nickname'
                                            value={type}
                                            checked={addressType === type}
                                            onChange={() => {
                                                if (type === 'Others') {
                                                    setAddressType('Others');
                                                    handleInputChange(
                                                        'nickname',
                                                        ''
                                                    );
                                                } else {
                                                    setAddressType(type);
                                                    handleInputChange(
                                                        'nickname',
                                                        type
                                                    );
                                                }
                                            }}
                                            className='sr-only'
                                        />
                                        <div
                                            className={`w-5 h-5 rounded-full border-2 mr-2 flex items-center justify-center transition-colors ${
                                                addressType === type
                                                    ? 'border-yellow-400 btn-bg'
                                                    : 'border-gray-400'
                                            }`}
                                        >
                                            {addressType === type && (
                                                <div className='w-2 h-2 rounded-full bg-black' />
                                            )}
                                        </div>
                                        <span className='text-white'>
                                            {type}
                                        </span>
                                    </label>
                                )
                            )}
                        </div>
                        {addressType === 'Others' && (
                            <>
                                <input
                                    type='text'
                                    value={formData.nickname}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'nickname',
                                            e.target.value
                                        )
                                    }
                                    className='w-full px-4 py-3 mt-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-colors'
                                    placeholder='Enter custom address type'
                                />
                            </>
                        )}
                    </div>
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className='w-full btn-bg text-black py-4 rounded-lg font-semibold text-lg hover:bg-yellow-500 active:bg-yellow-600 transition-colors mt-8 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center'
                >
                    {isLoading && (
                        <Loader2 className='w-5 h-5 animate-spin mr-2' />
                    )}
                    {isLoading ? 'Saving...' : 'Save and move forward'}
                </button>
            </div>

            <div className='h-6' />
        </div>
    );
}
