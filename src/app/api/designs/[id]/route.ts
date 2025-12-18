import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

// Helper to get user from token
async function getUserFromToken(request: NextRequest) {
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

    try {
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

// GET a specific design
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> | { id: string } }
) {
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

        const resolvedParams = await Promise.resolve(params);
        const design = await prisma.design.findUnique({
            where: { id: resolvedParams.id },
            include: {
                product: true
            }
        });

        if (!design) {
            return NextResponse.json(
                { error: 'Design not found' },
                { status: 404 }
            );
        }

        // Only allow user to access their own designs
        if (design.userId !== user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        return NextResponse.json({ design }, { status: 200 });
    } catch (error: any) {
        console.error('Error fetching design:', error);
        
        // Handle database connection errors
        if (error?.code === 'P1001' || error?.code === 'P1000' || error?.name === 'PrismaClientInitializationError') {
            return NextResponse.json(
                { error: 'Database connection error' },
                { status: 500 }
            );
        }
        
        return NextResponse.json(
            { error: error?.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT update a design
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> | { id: string } }
) {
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

        const resolvedParams = await Promise.resolve(params);
        const design = await prisma.design.findUnique({
            where: { id: resolvedParams.id }
        });

        if (!design) {
            return NextResponse.json(
                { error: 'Design not found' },
                { status: 404 }
            );
        }

        if (design.userId !== user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { customizations, previewImage, tags, productId } = body;

        const updateData: any = {};
        if (customizations !== undefined) updateData.customizations = customizations;
        if (previewImage !== undefined) updateData.previewImage = previewImage;
        if (tags !== undefined) updateData.tags = tags;
        if (productId !== undefined) {
            // Verify product exists, but allow it if it's a fallback product
            try {
                const product = await prisma.product.findUnique({
                    where: { id: productId }
                });
                if (!product) {
                    // Allow fallback products (IDs like '1', '2', etc.)
                    console.warn(`Product ${productId} not found in database, but allowing update`);
                }
            } catch (dbError) {
                // If product check fails, still allow the update
                console.warn('Error checking product, allowing update anyway:', dbError);
            }
            updateData.productId = productId;
        }

        const updatedDesign = await prisma.design.update({
            where: { id: resolvedParams.id },
            data: updateData,
            include: {
                product: true
            }
        });

        return NextResponse.json({ design: updatedDesign }, { status: 200 });
    } catch (error: any) {
        console.error('Error updating design:', error);
        
        // Better error messages
        if (error?.code === 'P2002') {
            return NextResponse.json(
                { error: 'Design with this configuration already exists' },
                { status: 409 }
            );
        }
        
        if (error?.code === 'P2025') {
            return NextResponse.json(
                { error: 'Design not found' },
                { status: 404 }
            );
        }
        
        return NextResponse.json(
            { error: error?.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE a design
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> | { id: string } }
) {
    try {
        const user = await getUserFromToken(request);
        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const resolvedParams = await Promise.resolve(params);
        const design = await prisma.design.findUnique({
            where: { id: resolvedParams.id }
        });

        if (!design) {
            return NextResponse.json(
                { error: 'Design not found' },
                { status: 404 }
            );
        }

        if (design.userId !== user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        await prisma.design.delete({
            where: { id: resolvedParams.id }
        });

        return NextResponse.json(
            { message: 'Design deleted successfully' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Error deleting design:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

