import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma';

export interface AuthUser {
    id: string;
    email: string;
    name: string | null;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('token')?.value;

        if (!token) {
            return null;
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error('JWT_SECRET is not configured');
            return null;
        }

        const decoded = jwt.verify(
            token, 
            jwtSecret
        ) as { email: string };

        const user = await prisma.user.findUnique({
            where: { email: decoded.email },
            select: { id: true, email: true, name: true }
        });

        return user;
    } catch (error) {
        return null;
    }
}

export async function requireAuth(): Promise<AuthUser> {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error('Unauthorized');
    }
    return user;
}