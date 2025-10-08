import React from "react";

export default function Background({ children }: { children: React.ReactNode }) {
    return (
        <div
            className="bg-[#2C2C2C] grid items-center"
            style={{
                backgroundImage: "url('/bg.png')",
                backgroundRepeat: "repeat",
                backgroundSize: "cover",
                minHeight: "100vh",
                width: "100%",
            }}
        >
            {children}
        </div>
    );
}
