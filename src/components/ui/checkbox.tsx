import { type InputHTMLAttributes, forwardRef } from "react";
import { Check } from "lucide-react";

interface CheckboxProps
    extends Omit<
        InputHTMLAttributes<HTMLInputElement>,
        "type" | "children" | "dangerouslySetInnerHTML"
    > {
    label?: React.ReactNode;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
    ({ label, checked, ...props }, ref) => {
        return (
            <label className='flex items-center space-x-2 cursor-pointer'>
                <div className='relative pt-1'>
                    <input
                        ref={ref}
                        type='checkbox'
                        className='sr-only'
                        checked={checked}
                        {...props}
                    />
                    <div
                        className={`w-5 h-5 border-2 rounded ${
                            checked
                                ? "bg-[#FFF100] border-[#FFF100]"
                                : "border-gray-400"
                        } flex items-center justify-center`}
                    >
                        {checked && <Check size={12} className='text-black' />}
                    </div>
                </div>
                {label && (
                    <span className='text-gray-300 text-sm leading-snug'>
                        {label}
                    </span>
                )}
            </label>
        );
    }
);

Checkbox.displayName = "Checkbox";
export { Checkbox };
