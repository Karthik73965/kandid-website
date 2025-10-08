"use client";

import type React from "react";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "../ui/button";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import {
    verifyOTP,
    sendOTP,
    clearError,
    decrementTimer,
    resetOtpState,
} from "../../store/slices/authSlice";

export function OTPVerification() {
    const callbackUrl = useSearchParams().get("callbackUrl") || "";
    const [otp, setOtp] = useState(["", "", "", ""]);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { phone, otpId, loading, error, resendTimer } = useAppSelector(
        (state) => state.auth
    );

    useEffect(() => {
        if (!phone || !otpId) {
            router.back();
            return;
        }
    }, [phone, otpId, router]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                dispatch(decrementTimer());
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer, dispatch]);

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const otpCode = otp.join("");
        if (otpCode.length !== 4 || !otpId) return;

        dispatch(clearError());

        try {
            const meow = await dispatch(
                verifyOTP({ id: otpId, code: otpCode })
            ).unwrap();
            if (meow.accountExists) router.back();
            else router.replace("/profile");
        } catch (error) {
            console.error("Failed to verify OTP:", error);
        }
    };

    const handleResend = async () => {
        if (!phone || resendTimer > 0) return;

        try {
            await dispatch(sendOTP(phone)).unwrap();
        } catch (error) {
            console.error("Failed to resend OTP:", error);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs
            .toString()
            .padStart(2, "0")}`;
    };

    if (!phone || !otpId) {
        return null;
    }

    return (
        <div className=' flex items-center justify-center p-4'>
            <div className='bg-[#282828] rounded-2xl p-8 w-full max-w-md border-[0.5px] border-gray-500'>
                <div className='text-center mb-8'>
                    <h1 className='text-2xl font-bold text-white mb-4'>
                        Enter the OTP received
                    </h1>
                    <p className='text-gray-300'>
                        Sending to <span className='y-text'>+91 {phone}</span>,{" "}
                        <button
                            onClick={() => {
                                dispatch(resetOtpState());
                                router.push("/auth/login");
                            }}
                            className=' underline '
                        >
                            Not Yours?
                        </button>
                    </p>
                </div>

                <form onSubmit={handleSubmit} className='space-y-6'>
                    <div className='flex justify-center space-x-2'>
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={(el) => {
                                    inputRefs.current[index] = el;
                                }}
                                type='text'
                                inputMode='numeric'
                                maxLength={1}
                                value={digit}
                                onChange={(e) =>
                                    handleOtpChange(index, e.target.value)
                                }
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                className={`w-12 h-12 text-center text-xl font-bold rounded-lg border-2 bg-[#484848] text-white focus:outline-none focus:ring-2 transition-colors appearance-none ${
                                    digit
                                        ? "border-white bg-[#282828] text-black"
                                        : "border-gray-600 focus:ring-white"
                                }`}
                            />
                        ))}
                    </div>

                    <div className='text-center'>
                        <p className='text-gray-400 text-sm mb-2'>
                            Not received?{" "}
                            <button
                                type='button'
                                onClick={handleResend}
                                disabled={resendTimer > 0}
                                className={`${
                                    resendTimer > 0
                                        ? "text-gray-500 cursor-not-allowed"
                                        : "y-text "
                                }`}
                            >
                                Resend
                            </button>
                        </p>
                        {resendTimer > 0 && (
                            <p className='text-gray-500 text-sm'>
                                resend code in {formatTime(resendTimer)}
                            </p>
                        )}
                    </div>

                    {error && (
                        <div className='text-red-400 text-sm text-center'>
                            {error}
                        </div>
                    )}

                    <Button
                        type='submit'
                        className='w-full'
                        disabled={loading || otp.join("").length !== 4}
                    >
                        {loading ? "Verifying..." : "Submit"}
                    </Button>
                </form>
            </div>
        </div>
    );
}
