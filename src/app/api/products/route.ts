import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all products
export async function GET() {
    try {
        // Check if DATABASE_URL is available
        if (!process.env.DATABASE_URL) {
            console.warn('DATABASE_URL not set, returning empty products array');
            return NextResponse.json({ products: [] }, { status: 200 });
        }

        const products = await prisma.product.findMany({
            orderBy: { createdAt: 'asc' }
        });
        
        // If no products exist, return empty array (client will use fallback)
        return NextResponse.json({ products }, { status: 200 });
    } catch (error: any) {
        console.error('Error fetching products:', error);
        
        // If database connection fails, return empty array so client can use fallback
        // This is better than throwing an error that breaks the UI
        if (
            error?.message?.includes('DATABASE_URL') || 
            error?.code === 'P1001' ||
            error?.code === 'P1000' ||
            error?.message?.includes('connection') ||
            error?.name === 'PrismaClientInitializationError'
        ) {
            console.warn('Database connection issue, returning empty products array');
            return NextResponse.json({ products: [] }, { status: 200 });
        }
        
        // For other errors, still return empty array to prevent UI breakage
        return NextResponse.json({ products: [] }, { status: 200 });
    }
}

// POST create a product (for seeding/admin)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, baseImage, customizableParts } = body;

        if (!name) {
            return NextResponse.json(
                { error: 'Name is required' },
                { status: 400 }
            );
        }

        const product = await prisma.product.create({
            data: {
                name,
                baseImage: baseImage || null,
                customizableParts: customizableParts || []
            }
        });

        return NextResponse.json({ product }, { status: 201 });
    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

