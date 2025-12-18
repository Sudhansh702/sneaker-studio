import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

// Helper to get user from token
async function getUserFromToken(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }

        const token = authHeader.substring(7);
        const jwtSecret = process.env.JWT_SECRET;
        
        if (!jwtSecret) {
            console.warn('JWT_SECRET not configured');
            return null;
        }

        if (!process.env.DATABASE_URL) {
            console.warn('DATABASE_URL not configured');
            return null;
        }

        const decoded = jwt.verify(token, jwtSecret) as { email: string };
        const user = await prisma.user.findUnique({
            where: { email: decoded.email }
        });
        return user;
    } catch (error: any) {
        // Log JWT errors separately from DB errors
        if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError') {
            console.warn('Invalid or expired token');
        } else {
            console.error('Error getting user from token:', error);
        }
        return null;
    }
}

// GET all designs for the authenticated user
export async function GET(request: NextRequest) {
    try {
        // Check DATABASE_URL
        if (!process.env.DATABASE_URL) {
            return NextResponse.json(
                { designs: [], total: 0, hasMore: false },
                { status: 200 }
            );
        }

        const user = await getUserFromToken(request);
        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const searchParams = request.nextUrl.searchParams;
        const tag = searchParams.get('tag');
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = parseInt(searchParams.get('offset') || '0');

        const where: any = { userId: user.id };
        if (tag) {
            where.tags = {
                has: tag
            };
        }

        const [designs, total] = await Promise.all([
            prisma.design.findMany({
                where,
                include: {
                    product: true
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset
            }),
            prisma.design.count({ where })
        ]);

        return NextResponse.json({
            designs,
            total,
            hasMore: offset + limit < total
        }, { status: 200 });
    } catch (error: any) {
        console.error('Error fetching designs:', error);
        
        // If database connection fails, return empty array
        if (error?.code === 'P1001' || error?.code === 'P1000' || error?.name === 'PrismaClientInitializationError') {
            return NextResponse.json(
                { designs: [], total: 0, hasMore: false },
                { status: 200 }
            );
        }
        
        return NextResponse.json(
            { error: 'Internal server error', designs: [], total: 0, hasMore: false },
            { status: 500 }
        );
    }
}

// POST create a new design
export async function POST(request: NextRequest) {
    try {
        // Check DATABASE_URL
        if (!process.env.DATABASE_URL) {
            return NextResponse.json(
                { error: 'Database not configured' },
                { status: 500 }
            );
        }

        const user = await getUserFromToken(request);
        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { productId, customizations, previewImage, tags } = body;

        if (!productId || !customizations) {
            return NextResponse.json(
                { error: 'Product ID and customizations are required' },
                { status: 400 }
            );
        }

        // Verify product exists
        let product;
        try {
            product = await prisma.product.findUnique({
                where: { id: productId }
            });
        } catch (dbError: any) {
            console.error('Database error checking product:', dbError);
            // If product check fails but we have a productId, allow it to proceed
            // This handles cases where product might be from fallback
        }

        if (!product) {
            // If product doesn't exist in DB, we'll still allow saving with the productId
            // This handles fallback products that don't exist in the database
            console.warn(`Product ${productId} not found in database, but allowing save`);
        }

        const design = await prisma.design.create({
            data: {
                userId: user.id,
                productId,
                customizations,
                previewImage: previewImage || null,
                tags: tags || []
            },
            include: {
                product: true
            }
        });

        return NextResponse.json({ design }, { status: 201 });
    } catch (error: any) {
        console.error('Error creating design:', error);
        
        // Better error messages
        if (error?.code === 'P2002') {
            return NextResponse.json(
                { error: 'Design with this configuration already exists' },
                { status: 409 }
            );
        }
        
        if (error?.code === 'P2003') {
            return NextResponse.json(
                { error: 'Invalid product or user reference' },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: error?.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

