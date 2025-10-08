"use client";

import type React from "react";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { sendOTP, clearError } from "../../store/slices/authSlice";

export function LoginForm() {
    const callbackUrl = useSearchParams().get("callbackUrl");
    console.log("Callback URL:", callbackUrl);
    const [phone, setPhone] = useState("");
    const [agreed, setAgreed] = useState(false);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { loading, error } = useAppSelector((state) => state.auth);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!phone.trim()) {
            return;
        }

        if (!agreed) {
            return;
        }

        dispatch(clearError());

        try {
            await dispatch(sendOTP(phone)).unwrap();
            router.replace(
                "/auth/verify?callbackUrl=" +
                    encodeURIComponent(callbackUrl || "")
            );
        } catch (error) {
            console.error("Failed to send OTP:", error);
        }
    };

    return (
        <div className=' flex items-center  justify-center p-4'>
            <div className='bg-[#282828] rounded-2xl p-8 w-full max-w-md border-[0.5px] border-gray-500'>
                <div className='text-center mb-8'>
                    <h1 className='text-2xl font-bold text-white mb-2'>
                        Login or Signup
                    </h1>
                    <span className='y-text font-medium'>Welcome </span>to
                    Kandid!
                </div>

                <form onSubmit={handleSubmit} className='space-y-6'>
                    <div>
                        <label className='block text-gray-300 mb-2'>
                            Enter your mobile number :
                        </label>
                        <div className='flex'>
                            <div className='bg-[#484848]  rounded-l-lg px-3 py-3  text-white border-gray-400 border-r-1'>
                                +91
                            </div>
                            <Input
                                type='tel'
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder=''
                                className='rounded-l-none border-l-0 b'
                                error={!!error}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className='text-red-400  text-center'>{error}</div>
                    )}

                    <div className='w-fit mx-auto'>
                        <Button
                            type='submit'
                            className='w-fit mx-auto'
                            disabled={loading || !phone.trim() || !agreed}
                        >
                            {loading ? "Sending..." : "Send OTP"}
                        </Button>
                    </div>

                    <div className='flex items-center space-x-2'>
                        <Checkbox
                            checked={agreed}
                            onChange={(e) => setAgreed(e.target.checked)}
                            label={
                                <div className='mt-1 text-[13px]'>
                                    I agree to the{" "}
                                    <a
                                        href='/terms-conditions'
                                        className='underline'
                                    >
                                        Terms & Conditions
                                    </a>{" "}
                                    {/* <br /> */}
                                    and{" "}
                                    <a
                                        href='/privacy-policy'
                                        className='underline '
                                    >
                                        Privacy Policy
                                    </a>
                                </div>
                            }
                        />
                    </div>
                </form>
            </div>
        </div>
    );
}
