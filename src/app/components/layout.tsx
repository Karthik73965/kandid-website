export default function Layout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <main className='min-h-svh relative max-h-svh bg-[#171717] overflow-y-auto scrollbar-hide'>
            <div className='max-w-[430px] text-white mx-auto'>{children}</div>
        </main>
    );
}
