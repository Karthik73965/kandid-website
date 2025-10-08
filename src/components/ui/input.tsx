import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", error, ...props }, ref) => {
    const baseClasses =
      "w-full px-4 py-3 bg-[#484848] border rounded-lg text-white placeholder-gray-400 focus:outline-none transition-colors";
    const errorClasses = error
      ? "border-red-500 focus:ring-red-500"
      : "border-gray-600";

    return (
      <input
        ref={ref}
        className={`${baseClasses} ${errorClasses} ${className}`}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
export { Input };
