'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Search, Trash2, Edit, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Shoe from '@/components/shoe';
import Link from 'next/link';
import { useInView } from 'react-intersection-observer';

interface Design {
    id: string;
    userId: string;
    productId: string;
    customizations: {
        laceColor: string;
        soleColor: string;
        upperColor: string;
        backColor: string;
        textColor: string;
        customText?: string;
        material?: string;
    };
    previewImage?: string;
    tags: string[];
    createdAt: string;
    updatedAt: string;
    product: {
        id: string;
        name: string;
        type: string;
    };
}

export default function GalleryPage() {
    const [designs, setDesigns] = useState<Design[]>([]);
    const [filteredDesigns, setFilteredDesigns] = useState<Design[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasMore, setHasMore] = useState(true);
    const [offset, setOffset] = useState(0);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const router = useRouter();

    const { ref, inView } = useInView({
        threshold: 0,
    });

    const fetchDesigns = useCallback(async (reset = false) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }

            const currentOffset = reset ? 0 : offset;
            const response = await fetch(
                `/api/designs?limit=12&offset=${currentOffset}${selectedTag ? `&tag=${selectedTag}` : ''}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch designs');
            }

            const data = await response.json();
            
            if (reset) {
                setDesigns(data.designs);
            } else {
                setDesigns(prev => [...prev, ...data.designs]);
            }
            
            setHasMore(data.hasMore);
            setOffset(reset ? data.designs.length : currentOffset + data.designs.length);
        } catch (error) {
            console.error('Error fetching designs:', error);
            toast.error('Failed to load designs');
        } finally {
            setIsLoading(false);
        }
    }, [offset, selectedTag, router]);

    useEffect(() => {
        fetchDesigns(true);
    }, [selectedTag]);

    // Infinite scroll
    useEffect(() => {
        if (inView && hasMore && !isLoading) {
            fetchDesigns(false);
        }
    }, [inView, hasMore, isLoading, fetchDesigns]);

    // Filter designs by search term
    useEffect(() => {
        if (!searchTerm) {
            setFilteredDesigns(designs);
        } else {
            const filtered = designs.filter(design => {
                const searchLower = searchTerm.toLowerCase();
                return (
                    design.product.name.toLowerCase().includes(searchLower) ||
                    design.customizations.customText?.toLowerCase().includes(searchLower) ||
                    design.tags.some(tag => tag.toLowerCase().includes(searchLower))
                );
            });
            setFilteredDesigns(filtered);
        }
    }, [searchTerm, designs]);

    const handleDelete = async (designId: string) => {
        if (!confirm('Are you sure you want to delete this design?')) {
            return;
        }

        setIsDeleting(designId);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch(`/api/designs/${designId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete design');
            }

            toast.success('Design deleted successfully');
            setDesigns(prev => prev.filter(d => d.id !== designId));
            setFilteredDesigns(prev => prev.filter(d => d.id !== designId));
        } catch (error) {
            console.error('Error deleting design:', error);
            toast.error('Failed to delete design');
        } finally {
            setIsDeleting(null);
        }
    };

    const handleLoadDesign = (design: Design) => {
        // Navigate to customizer with design data
        const params = new URLSearchParams({
            designId: design.id,
        });
        router.push(`/customiser?${params.toString()}`);
    };

    // Get all unique tags from designs
    const allTags = Array.from(new Set(designs.flatMap(d => d.tags)));

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2">My Designs</h1>
                    <p className="text-muted-foreground">View and manage your saved shoe designs</p>
                </div>

                {/* Search and Filter */}
                <div className="mb-6 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, text, or tags..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Tags Filter */}
                    {allTags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant={selectedTag === null ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setSelectedTag(null)}
                            >
                                All
                            </Button>
                            {allTags.map(tag => (
                                <Button
                                    key={tag}
                                    variant={selectedTag === tag ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setSelectedTag(tag)}
                                >
                                    {tag}
                                </Button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Designs Grid */}
                {isLoading && designs.length === 0 ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                ) : filteredDesigns.length === 0 ? (
                    <Card className="py-20">
                        <CardContent className="text-center">
                            <p className="text-muted-foreground mb-4">
                                {searchTerm ? 'No designs match your search' : 'No designs yet'}
                            </p>
                            <Link href="/customiser">
                                <Button>Create Your First Design</Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredDesigns.map((design) => (
                                <Card key={design.id} className="overflow-hidden">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="text-lg">
                                                    {design.product.name}
                                                </CardTitle>
                                                {design.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        {design.tags.map(tag => (
                                                            <span
                                                                key={tag}
                                                                className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {/* Preview */}
                                        <div className="flex items-center justify-center p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg">
                                            <Shoe
                                                type={design.product.type as any}
                                                laceColor={design.customizations.laceColor as any}
                                                soleColor={design.customizations.soleColor as any}
                                                upperColor={design.customizations.upperColor as any}
                                                backColor={design.customizations.backColor as any}
                                                text={design.customizations.textColor as any}
                                                customText={design.customizations.customText}
                                            />
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleLoadDesign(design)}
                                                className="flex-1"
                                            >
                                                <Edit className="w-4 h-4 mr-2" />
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(design.id)}
                                                disabled={isDeleting === design.id}
                                                className="text-destructive hover:text-destructive"
                                            >
                                                {isDeleting === design.id ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Trash2 className="w-4 h-4" />
                                                )}
                                            </Button>
                                        </div>

                                        {/* Metadata */}
                                        <div className="text-xs text-muted-foreground pt-2 border-t">
                                            Created: {new Date(design.createdAt).toLocaleDateString()}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {/* Infinite scroll trigger */}
                        {hasMore && (
                            <div ref={ref} className="flex items-center justify-center py-8">
                                <Loader2 className="w-6 h-6 animate-spin" />
                            </div>
                        )}
                    </>
                )}

                {/* Back to Customizer */}
                <div className="mt-8 text-center">
                    <Link href="/customiser">
                        <Button variant="outline">Back to Customizer</Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

