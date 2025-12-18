"use client"
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/stores/user';
import { useEffect } from 'react';

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { isAuthenticated, isLoading, fetchUser } = useUserStore();
    const router = useRouter();

    useEffect(() => {
        // Check if token exists in localStorage
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        
        if (!token) {
            router.push('/login');
            return;
        }

        // If not authenticated and not loading, try to fetch user
        if (!isAuthenticated && !isLoading) {
            fetchUser();
        }
    }, [isAuthenticated, isLoading, fetchUser, router]);

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    // Redirect if not authenticated
    if (!isAuthenticated) {
        return null; // Router.push will handle redirect
    }

    return (
        <div>
            <Header />
            {children}
            <Footer />
        </div>
    )
}