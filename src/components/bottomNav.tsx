"use client";
import { UserCircle } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

export default function BottomNav() {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <nav className='fixed z-20 bottom-0 max-w-[430px] w-full flex justify-center text-white '>
            <div className='w-full bg-[#1E1E1E] flex justify-around items-center text-[0.7rem]  px-2 py-2.5 md:text-[0.8rem]'>
                {/* Home */}
                <button
                    onClick={() => router.push("/")}
                    className={`flex flex-col items-center  transition ${
                        pathname === "/" ? "text-[#FFF100] " : "text-white"
                    }`}
                >
                    <Image
                        src={
                            pathname === "/" ? "/home-active.svg" : "/home.svg"
                        }
                        width={24}
                        height={24}
                        className='h-[21px] w-[21px]  md:h-[24px] md:w-[24px] cursor-pointer'
                        alt='Home'
                    />
                    <span>Home</span>
                </button>

                {/* Categories */}
                <button
                    onClick={() => router.push("/categories")}
                    className={`flex flex-col items-center transition
            ${pathname === "/categories" ? "text-[#FFF100] " : "text-white"}`}
                >
                    <Image
                        src={
                            pathname === "/categories"
                                ? "/menu-active.svg"
                                : "/menu.svg"
                        }
                        width={24}
                        height={24}
                        className='h-[21px] w-[21px]  md:h-[24px] md:w-[24px] cursor-pointer'
                        alt='Categories'
                    />
                    <span>Category</span>
                </button>

                {/* Profile */}
                <button
                    onClick={() => router.push("/menu", { scroll: false })}
                    className='flex flex-col items-center'
                >
                    <Image
                        src='/profile.svg'
                        width={24}
                        height={24}
                        className='h-[21px] w-[21px]  md:h-[24px] md:w-[24px] cursor-pointer'
                        alt='Categories'
                    />
                    <span>Profile</span>
                </button>
            </div>
        </nav>
    );
}
