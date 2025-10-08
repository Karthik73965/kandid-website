import React, { Dispatch, SetStateAction } from "react";

export default function Gender({
    gender,
    setgender,
}: {
    gender: string;
    setgender: Dispatch<SetStateAction<string>>;
}) {
    const categories = [
        {
            name: "women",
            imageUrl: "/women.png",
        },
        {
            name: "men",
            imageUrl: "/men.png",
        },
    ];

    return (
        <div className='flex gap-4 px-3 my-3 w-full'>
            {categories.map((i, idx) => (
                <div
                    key={idx}
                    onClick={() => setgender(i.name)}
                    className={`rounded-2xl relative h-auto overflow-hidden cursor-pointer border-2 w-1/2 transition-all duration-200 ease-in-out ${
                        gender === i.name
                            ? "border-white"
                            : "border-transparent"
                    }`}
                >
                    <div
                        className={`absolute inset-0 z-10 capitalize flex items-end justify-center pb-1.5 text-white md:text-lg text-shadow-2xs transition-all duration-200 ease-in-out ${
                            gender === i.name
                                ? "bg-linear-0 from-[#0000005e] pb-2"
                                : "bg-linear-0 from-[#0000009a]"
                        }`}
                    >
                        {i.name}
                    </div>

                    <img
                        src={i.imageUrl}
                        alt={i.name}
                        className='w-full h-auto object-fill relative z-0'
                    />
                </div>
            ))}
        </div>
    );
}
