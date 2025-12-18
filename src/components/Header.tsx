"use client"
import Link from "next/link";
import { useUserStore } from "@/stores/user";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Header() {
    const { user, isAuthenticated, fetchUser, logout } = useUserStore();
    const router = useRouter();
    // In Header.tsx
    const hasFetched = useRef(false);

    useEffect(() => {
        if (!hasFetched.current && !user) {
            hasFetched.current = true;
            fetchUser();
        }
    }, [fetchUser, user]);


    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    return (
        <header className="flex justify-between items-center p-4 border-b">
            <Link href="/" className="text-2xl font-bold">Sneaker Studio</Link>
            <nav className="flex gap-4 items-center">
                {isAuthenticated && user ? (
                    <>
                        <Link href="/customiser" className="text-sm hover:underline">Customizer</Link>
                        <Link href="/gallery" className="text-sm hover:underline">Gallery</Link>
                        <span className="text-sm">Hello, {user.name || user.email}</span>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link href="/login">Login</Link>
                        <Link href="/signup">Signup</Link>
                    </>
                )}
            </nav>
        </header>
    )
}