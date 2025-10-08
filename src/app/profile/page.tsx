'use client';

import { useState, useRef, useEffect } from 'react';
import { Camera, ArrowLeft, Loader2 } from 'lucide-react';
import { RootState } from '@/store/store';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import toast, { Toaster } from 'react-hot-toast';

interface UserProfile {
    name: string;
    email: string;
    gender: 'MALE' | 'FEMALE' | 'OTHERS' | '';
    mobileNumber: string;
    profilePicture: string;
    dateOfBirth: string;
    [key: string]: string; // Allow additional fields
}

interface JwtPayload {
    sub: string;
    email?: string;
    exp?: number;
    iat?: number;
}

export default function ProfilePage() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    const router = useRouter();
    const { isAuthenticated, isInitialized, token } = useSelector(
        (state: RootState) => state.auth
    );

    const [profile, setProfile] = useState<UserProfile>({
        name: '',
        email: '',
        gender: '',
        mobileNumber: '',
        profilePicture: '',
        dateOfBirth: '',
    });

    const [isEditing, setIsEditing] = useState<string | null>(null);
    const [tempValue, setTempValue] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isLoading, setIsLoading] = useState(true); // page loading
    const [isSaving, setIsSaving] = useState(false); // button loading

    // Redirect & Load profile on auth
    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace(
                '/auth/login' +
                    `?callbackUrl=${encodeURIComponent(window.location.href)}`
            );
        } else if (isInitialized && isAuthenticated && token) {
            try {
                const decoded = jwtDecode<JwtPayload>(token);
                setProfile((prev) => ({
                    ...prev,
                    mobileNumber: decoded.sub || prev.mobileNumber,
                    email: decoded.email || prev.email,
                }));
            } catch (err) {
                console.error('Invalid JWT:', err);
            }
            getCustomerProfile(token);
        }
    }, [isInitialized, isAuthenticated, token, router]);

    if (!isInitialized) {
        return (
            <div className='text-white p-4'>
                <Loader2 className='w-6 h-6 animate-spin inline-block mr-2' />
                Initializing...
            </div>
        );
    }
    if (!isAuthenticated) return null;

    // Fetch profile
    async function getCustomerProfile(token: string) {
        setIsLoading(true);
        try {
            const res = await fetch(`${backendUrl}/profile`, {
                headers: { Authorization: `${token}` },
            });

            const data = await res.json();

            if (res.status === 302) {
                // Create a new profile if not exists
                await fetch(`${backendUrl}/profile/save`, {
                    method: 'POST',
                    headers: { Authorization: `${token}` },
                });
            } else if (res.ok) {
                setProfile((prev) => ({
                    ...prev,
                    name: data.name || prev.name,
                    email: data.email || prev.email,
                    profilePicture: data.profilePicture || prev.profilePicture,
                    gender: data.gender || prev.gender,
                    dateOfBirth: data.dateOfBirth || prev.dateOfBirth,
                }));
            }
        } catch (error) {
            toast.error('Failed to load profile.');
            console.error('Error fetching profile:', error);
        } finally {
            setIsLoading(false);
        }
    }

    // Save profile
    async function handleSave() {
        setIsSaving(true);
        try {
            const res = await fetch(`${backendUrl}/profile/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `${token}`,
                },
                body: JSON.stringify(profile),
            });

            if (res.ok) {
                toast.success('Profile saved successfully!');
            } else {
                toast.error('Failed to save profile.');
            }
        } catch (err) {
            toast.error('Error saving profile.');
            console.error('Save error:', err);
        } finally {
            setIsSaving(false);
        }
    }

    // Edit field handlers
    const handleInputFocus = (field: string, currentValue: string) => {
        setIsEditing(field);
        setTempValue(currentValue);
    };

    const handleInputBlur = (field: keyof UserProfile) => {
        if (tempValue.trim() !== '') {
            setProfile((prev) => ({ ...prev, [field]: tempValue }));
        }
        setIsEditing(null);
        setTempValue('');
    };

    const handleGenderChange = (gender: UserProfile['gender']) => {
        setProfile((prev) => ({ ...prev, gender }));
    };

    // Profile picture upload
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setProfile((prev) => ({ ...prev, profilePicture: result }));
            };
            reader.readAsDataURL(file);
        }
    };

    if (isLoading) {
        return (
            <div className='flex items-center justify-center h-screen text-white'>
                <Loader2 className='w-8 h-8 animate-spin mr-2' />
                Loading profile...
            </div>
        );
    }

    return (
        <div className='mt-20 text-white'>
            {/* Cover
            <div className='relative'>
                <div
                    className='h-48 bg-cover bg-center'
                    style={{ backgroundImage: "url('/bg.png')" }}
                >
                    <div className='absolute inset-0 bg-opacity-40' />
                </div>

                Profile Picture
                <div className='absolute inset-x-0 top-16 flex flex-col items-center'>
                    <div className='relative'>
                        <div className='w-24 h-24 rounded-full overflow-hidden shadow-lg'>
                            <img
                                src={
                                    profile.profilePicture || "/placeholder.svg"
                                }
                                alt='Profile'
                                className='w-full h-full object-cover'
                            />
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className='absolute bottom-0 right-0 btn-bg rounded-full p-2 shadow-lg hover:bg-yellow-500'
                        >
                            <Camera className='w-4 h-4 text-black' />
                        </button>
                        <input
                            ref={fileInputRef}
                            type='file'
                            accept='image/*'
                            onChange={handleImageUpload}
                            className='hidden'
                        />
                    </div>
                    <h2 className='text-xl font-semibold mt-4'>
                        {profile.name}
                    </h2>
                </div>
            </div> */}

            {/* Details */}
            <div className='mx-10 pb-6'>
                <h3 className='text-lg font-semibold mb-6 border-b border-gray-700 pb-2'>
                    Personal Details
                </h3>

                <div className='space-y-6'>
                    {[
                        { label: 'Full Name', field: 'name', type: 'text' },
                        { label: 'Email', field: 'email', type: 'email' },
                        {
                            label: 'Mobile Number',
                            field: 'mobileNumber',
                            type: 'tel',
                        },
                    ].map(
                        ({
                            label,
                            field,
                            type,
                        }: {
                            label: string;
                            field: string;
                            type: string;
                        }) => (
                            <div key={field}>
                                <label className='block text-sm font-medium text-gray-300 mb-2'>
                                    {label}
                                </label>
                                <input
                                    type={type}
                                    value={
                                        isEditing === field
                                            ? tempValue
                                            : profile[field] || ''
                                    }
                                    onFocus={() =>
                                        handleInputFocus(
                                            field,
                                            profile[field] || ''
                                        )
                                    }
                                    onBlur={() =>
                                        handleInputBlur(
                                            field as keyof UserProfile
                                        )
                                    }
                                    onChange={(e) =>
                                        setTempValue(e.target.value)
                                    }
                                    className='w-full px-4 py-3 border border-gray-600 rounded-lg text-white bg-transparent placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400'
                                    placeholder={`Enter your ${label.toLowerCase()}`}
                                />
                            </div>
                        )
                    )}

                    {/* Gender */}
                    <div>
                        <label className='block text-sm font-medium text-gray-300 mb-3'>
                            Gender
                        </label>
                        <div className='flex space-x-6'>
                            {(['MALE', 'FEMALE', 'OTHERS'] as const).map(
                                (gender) => (
                                    <label
                                        key={gender}
                                        className='flex items-center cursor-pointer'
                                    >
                                        <input
                                            type='radio'
                                            name='gender'
                                            value={gender}
                                            checked={profile.gender === gender}
                                            onChange={() =>
                                                handleGenderChange(gender)
                                            }
                                            className='sr-only'
                                        />
                                        <div
                                            className={`w-5 h-5 rounded-full border-2 mr-2 flex items-center justify-center ${
                                                profile.gender === gender
                                                    ? 'border-yellow-400 btn-bg'
                                                    : 'border-gray-400'
                                            }`}
                                        >
                                            {profile.gender === gender && (
                                                <div className='w-2 h-2 rounded-full bg-black' />
                                            )}
                                        </div>
                                        <span className='capitalize'>
                                            {gender}
                                        </span>
                                    </label>
                                )
                            )}
                        </div>
                    </div>
                </div>

                <p className='text-sm text-gray-400 mt-6 mb-6'>
                    Click on the fields to edit your details.
                </p>

                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className='w-full btn-bg text-black py-4 rounded-lg font-semibold text-lg hover:bg-yellow-500 active:bg-yellow-600 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center'
                >
                    {isSaving && (
                        <Loader2 className='w-5 h-5 animate-spin mr-2' />
                    )}
                    {isSaving ? 'Saving...' : 'Save'}
                </button>
            </div>
        </div>
    );
}
