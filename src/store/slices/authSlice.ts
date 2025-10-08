import {
    createSlice,
    createAsyncThunk,
    type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

interface AuthState {
    isAuthenticated: boolean;
    token: string | null;
    phone: string | null;
    otpId: string | null;
    loading: boolean;
    error: string | null;
    otpSent: boolean;
    resendTimer: number;
    isInitialized: boolean;
}

const initialState: AuthState = {
    isAuthenticated: false,
    token: null,
    phone: null,
    otpId: null,
    loading: false,
    error: null,
    otpSent: false,
    resendTimer: 0,
    isInitialized: false, // Add this
};

// Add this new thunk to restore auth from cookies
export const restoreAuthFromCookie = createAsyncThunk(
    "auth/restoreFromCookie",
    async (_, { rejectWithValue }) => {
        try {
            const token = Cookies.get("auth_token");
            if (token) {
                // You can add token validation here if needed
                // For now, we'll assume if token exists, user is authenticated
                return { token };
            }
            return null;
        } catch {
            return rejectWithValue("Failed to restore authentication");
        }
    }
);

// Send OTP
export const sendOTP = createAsyncThunk(
    "auth/sendOTP",
    async (phone: string, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/otp/send?phone=${phone}`
            );

            return { phone, otpId: response.data };
        } catch {
            return rejectWithValue("Failed to send OTP");
        }
    }
);

// Verify OTP
export const verifyOTP = createAsyncThunk(
    "auth/verifyOTP",
    async ({ id, code }: { id: string; code: string }, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/otp/verify?id=${id}&code=${code}`
            );

            const { jwt, accountExists } = response.data;

            // Store token in cookie with 30 days expiry
            Cookies.set("auth_token", jwt, { expires: 30 });

            return { token: jwt, accountExists };
        } catch {
            return rejectWithValue("Invalid OTP");
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout: (state) => {
            state.isAuthenticated = false;
            state.token = null;
            state.phone = null;
            state.otpId = null;
            state.otpSent = false;
            Cookies.remove("auth_token");
        },
        clearError: (state) => {
            state.error = null;
        },
        setResendTimer: (state, action: PayloadAction<number>) => {
            state.resendTimer = action.payload;
        },
        decrementTimer: (state) => {
            if (state.resendTimer > 0) {
                state.resendTimer -= 1;
            }
        },
        resetOtpState: (state) => {
            state.otpSent = false;
            state.otpId = null;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Restore auth from cookie
            .addCase(restoreAuthFromCookie.fulfilled, (state, action) => {
                state.isInitialized = true;
                if (action.payload?.token) {
                    state.isAuthenticated = true;
                    state.token = action.payload.token;
                }
            })
            .addCase(restoreAuthFromCookie.rejected, (state) => {
                state.isInitialized = true;
            })
            // Send OTP
            .addCase(sendOTP.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(sendOTP.fulfilled, (state, action) => {
                state.loading = false;
                state.phone = action.payload.phone;
                state.otpId = action.payload.otpId;
                state.otpSent = true;
                state.resendTimer = 60;
            })
            .addCase(sendOTP.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Verify OTP
            .addCase(verifyOTP.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(verifyOTP.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.token = action.payload.token;
            })
            .addCase(verifyOTP.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const {
    logout,
    clearError,
    setResendTimer,
    decrementTimer,
    resetOtpState,
} = authSlice.actions;
export default authSlice.reducer;
