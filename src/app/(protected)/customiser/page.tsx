'use client';

import { useState, useEffect, useRef } from 'react';
import Shoe from '@/components/shoe';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { LaceColor, SoleColor, UpperColor, BackColor, TextColor, Material, ShoeType } from '@/types';
import { toast } from 'sonner';
import { ZoomIn, ZoomOut, RotateCw, Download, Save, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

const AVAILABLE_COLORS = [
    { name: 'red', hex: '#EF4444' },
    { name: 'blue', hex: '#3B82F6' },
    { name: 'green', hex: '#10B981' },
    { name: 'yellow', hex: '#FBBF24' },
    { name: 'purple', hex: '#A855F7' },
    { name: 'orange', hex: '#F97316' },
    { name: 'pink', hex: '#EC4899' },
    { name: 'brown', hex: '#92400E' },
    { name: 'black', hex: '#1F2937' },
    { name: 'white', hex: '#FFFFFF' },
] as const;

// Map product names to shoe types
const PRODUCT_TYPE_MAP: Record<string, ShoeType> = {
    'Air Max 90': 'air-max',
    'Jordan 1': 'jordan',
    'Nike Dunk': 'nike',
    'Adidas Originals': 'adidas',
};

interface Product {
    id: string;
    name: string;
    type: ShoeType;
}

const MATERIALS: { value: Material; label: string }[] = [
    { value: 'leather', label: 'Leather' },
    { value: 'canvas', label: 'Canvas' },
];

type ColorName = LaceColor | SoleColor | UpperColor | BackColor | TextColor;

interface ColorPickerProps {
    title: string;
    currentColor: ColorName;
    onColorChange: (color: ColorName) => void;
}

function ColorPicker({ title, currentColor, onColorChange }: ColorPickerProps) {
    return (
        <div className="space-y-3">
            <Label className="text-sm font-semibold">{title}</Label>
            <div className="grid grid-cols-5 gap-2">
                {AVAILABLE_COLORS.map((color) => (
                    <button
                        key={color.name}
                        onClick={() => onColorChange(color.name as ColorName)}
                        className={`
                            relative w-full aspect-square rounded-lg border-2 transition-all
                            hover:scale-110 hover:shadow-lg
                            ${currentColor === color.name 
                                ? 'border-foreground ring-2 ring-primary ring-offset-2 scale-110' 
                                : 'border-border hover:border-foreground/50'
                            }
                        `}
                        style={{ backgroundColor: color.hex }}
                        aria-label={`Select ${color.name} for ${title}`}
                        title={color.name}
                    >
                        {currentColor === color.name && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    style={{ 
                                        color: color.name === 'white' || color.name === 'yellow' || color.name === 'pink' 
                                            ? '#000' 
                                            : '#fff' 
                                    }}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={3}
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            </div>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}

interface SaveDesignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string, tags: string[]) => void;
    isLoading?: boolean;
}

function SaveDesignModal({ isOpen, onClose, onSave, isLoading }: SaveDesignModalProps) {
    const [name, setName] = useState('');
    const [tagsInput, setTagsInput] = useState('');

    if (!isOpen) return null;

    const handleSave = () => {
        const tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        onSave(name || 'Untitled Design', tags);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Save Design</CardTitle>
                        <Button variant="ghost" size="icon" onClick={onClose}>
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="design-name">Design Name</Label>
                        <Input
                            id="design-name"
                            placeholder="My Custom Shoe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                            id="tags"
                            placeholder="summer, sporty, custom"
                            value={tagsInput}
                            onChange={(e) => setTagsInput(e.target.value)}
                            disabled={isLoading}
                        />
                        <p className="text-xs text-muted-foreground">
                            Add tags to help you find this design later
                        </p>
                    </div>
                    <div className="flex gap-2 justify-end">
                        <Button variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Save Design'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function CustomizerPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [laceColor, setLaceColor] = useState<LaceColor>('white');
    const [soleColor, setSoleColor] = useState<SoleColor>('white');
    const [upperColor, setUpperColor] = useState<UpperColor>('red');
    const [backColor, setBackColor] = useState<BackColor>('black');
    const [textColor, setTextColor] = useState<TextColor>('black');
    const [customText, setCustomText] = useState<string>('');
    const [material, setMaterial] = useState<Material>('leather');
    
    // Zoom and pan state
    const [zoom, setZoom] = useState(1);
    const [panX, setPanX] = useState(0);
    const [panY, setPanY] = useState(0);
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const previewRef = useRef<HTMLDivElement>(null);
    
    // Save modal state
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const router = useRouter();
    const searchParams = useSearchParams();
    const [currentDesignId, setCurrentDesignId] = useState<string | null>(null);
    const [hasLoadedDesign, setHasLoadedDesign] = useState(false);

    // Fetch products on mount
    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchProducts = async () => {
        // Always have fallback products ready
        const fallbackProducts: Product[] = [
            { id: '1', name: 'Air Max 90', type: 'air-max' },
            { id: '2', name: 'Jordan 1', type: 'jordan' },
            { id: '3', name: 'Nike Dunk', type: 'nike' },
            { id: '4', name: 'Adidas Originals', type: 'adidas' },
        ];

        try {
            const response = await fetch('/api/products');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            // Use products from API if available, otherwise use fallback
            let mappedProducts: Product[] = [];
            if (data.products && Array.isArray(data.products) && data.products.length > 0) {
                mappedProducts = data.products.map((p: any) => ({
                    id: p.id,
                    name: p.name,
                    type: PRODUCT_TYPE_MAP[p.name] || 'air-max'
                }));
            }
            
            // Use API products if available, otherwise fallback
            const finalProducts = mappedProducts.length > 0 ? mappedProducts : fallbackProducts;
            setProducts(finalProducts);
            if (!selectedProduct) {
                setSelectedProduct(finalProducts[0]);
            }
        } catch (error) {
            // Silently use fallback products - don't show error to user
            // The app will work fine with fallback products
            console.log('Using fallback products (API unavailable)');
            setProducts(fallbackProducts);
            if (!selectedProduct) {
                setSelectedProduct(fallbackProducts[0]);
            }
        }
    };

    // Load design if designId is in URL
    useEffect(() => {
        const designId = searchParams.get('designId');
        if (designId && !hasLoadedDesign && products.length > 0) {
            loadDesign(designId);
        }
    }, [searchParams, hasLoadedDesign, products]);

    const loadDesign = async (designId: string) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch(`/api/designs/${designId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || 'Failed to load design';
                throw new Error(errorMessage);
            }

            const design = data.design;
            if (!design) {
                throw new Error('Design not found');
            }

            // Find matching product - try products from state first, then fallback
            let product = products.find(p => p.id === design.productId);
            
            // If product not found, create a fallback product based on productId
            if (!product && design.productId) {
                // Use fallback product mapping
                const fallbackProducts: Product[] = [
                    { id: '1', name: 'Air Max 90', type: 'air-max' },
                    { id: '2', name: 'Jordan 1', type: 'jordan' },
                    { id: '3', name: 'Nike Dunk', type: 'nike' },
                    { id: '4', name: 'Adidas Originals', type: 'adidas' },
                ];
                product = fallbackProducts.find(p => p.id === design.productId);
            }

            if (product) {
                setSelectedProduct(product);
            }

            // Set customizations
            if (design.customizations) {
                const cust = design.customizations;
                if (cust.laceColor) setLaceColor(cust.laceColor);
                if (cust.soleColor) setSoleColor(cust.soleColor);
                if (cust.upperColor) setUpperColor(cust.upperColor);
                if (cust.backColor) setBackColor(cust.backColor);
                if (cust.textColor) setTextColor(cust.textColor);
                if (cust.customText !== undefined) setCustomText(cust.customText || '');
                if (cust.material) setMaterial(cust.material);
            }

            setCurrentDesignId(designId);
            setHasLoadedDesign(true);
            toast.success('Design loaded successfully');
        } catch (error: any) {
            console.error('Error loading design:', error);
            const errorMessage = error?.message || 'Failed to load design';
            toast.error(errorMessage);
        }
    };

    // Handle zoom
    const handleZoomIn = () => {
        setZoom(prev => Math.min(prev + 0.1, 2));
    };

    const handleZoomOut = () => {
        setZoom(prev => Math.max(prev - 0.1, 0.5));
    };

    const handleResetZoom = () => {
        setZoom(1);
        setPanX(0);
        setPanY(0);
    };

    // Handle pan
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsPanning(true);
        setPanStart({ x: e.clientX - panX, y: e.clientY - panY });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            setPanX(e.clientX - panStart.x);
            setPanY(e.clientY - panStart.y);
        }
    };

    const handleMouseUp = () => {
        setIsPanning(false);
    };

    // Export as image
    const handleExport = async () => {
        try {
            const previewElement = previewRef.current;
            if (!previewElement) return;

            // Use html2canvas or similar - for now, we'll create a simple canvas approach
            // Since we're using React components, we'll need to convert to image differently
            // For now, let's use a simpler approach - screenshot the preview area
            toast.info('Export functionality requires additional setup. Saving to gallery instead...');
            setIsSaveModalOpen(true);
        } catch (error) {
            toast.error('Failed to export image');
        }
    };

    // Save design
    const handleSaveDesign = async (name: string, tags: string[]) => {
        setIsSaving(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to save designs');
                router.push('/login');
                return;
            }

            if (!selectedProduct?.id) {
                toast.error('Please select a product first');
                return;
            }

            const customizations = {
                laceColor,
                soleColor,
                upperColor,
                backColor,
                textColor,
                customText,
                material,
            };

            // Update existing design or create new one
            const url = currentDesignId ? `/api/designs/${currentDesignId}` : '/api/designs';
            const method = currentDesignId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    productId: selectedProduct.id,
                    customizations,
                    tags,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.error || 'Failed to save design';
                throw new Error(errorMessage);
            }

            toast.success(currentDesignId ? 'Design updated successfully!' : 'Design saved successfully!');
            setIsSaveModalOpen(false);
            router.push('/gallery');
        } catch (error: any) {
            console.error('Error saving design:', error);
            const errorMessage = error?.message || 'Failed to save design. Please try again.';
            toast.error(errorMessage);
        } finally {
            setIsSaving(false);
        }
    };

    // Validation: Ensure text is visible
    const isTextVisible = () => {
        const textColorObj = AVAILABLE_COLORS.find(c => c.name === textColor);
        const upperColorObj = AVAILABLE_COLORS.find(c => c.name === upperColor);
        
        if (!textColorObj || !upperColorObj) return true;
        
        // Simple contrast check - if both are dark or both are light, there might be issues
        const lightColors = ['white', 'yellow', 'pink'];
        const textIsLight = lightColors.includes(textColor);
        const upperIsLight = lightColors.includes(upperColor);
        
        return textIsLight !== upperIsLight || textColor !== upperColor;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold mb-2">Shoe Customizer</h1>
                    <p className="text-muted-foreground">Design your perfect pair of shoes</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Panel - Product Selection & Color Controls */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Product Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Select Product</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-2">
                                    {products.map((product) => (
                                        <button
                                            key={product.id}
                                            onClick={() => setSelectedProduct(product)}
                                            className={`
                                                p-3 rounded-lg border-2 transition-all text-sm font-medium
                                                ${selectedProduct?.id === product.id
                                                    ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                                                    : 'border-border hover:border-primary/50'
                                                }
                                            `}
                                        >
                                            {product.name}
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Material Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Material</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-2">
                                    {MATERIALS.map((mat) => (
                                        <button
                                            key={mat.value}
                                            onClick={() => setMaterial(mat.value)}
                                            className={`
                                                p-3 rounded-lg border-2 transition-all text-sm font-medium
                                                ${material === mat.value
                                                    ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                                                    : 'border-border hover:border-primary/50'
                                                }
                                            `}
                                        >
                                            {mat.label}
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Color Controls */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Customize Colors</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <ColorPicker
                                    title="Laces"
                                    currentColor={laceColor}
                                    onColorChange={setLaceColor}
                                />
                                <ColorPicker
                                    title="Sole"
                                    currentColor={soleColor}
                                    onColorChange={setSoleColor}
                                />
                                <ColorPicker
                                    title="Upper/Body"
                                    currentColor={upperColor}
                                    onColorChange={setUpperColor}
                                />
                                <ColorPicker
                                    title="Back/Heel"
                                    currentColor={backColor}
                                    onColorChange={setBackColor}
                                />
                                <ColorPicker
                                    title="Text Color"
                                    currentColor={textColor}
                                    onColorChange={setTextColor}
                                />
                                {!isTextVisible() && (
                                    <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 p-2 rounded">
                                        ⚠️ Text may not be visible on this background
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Center - Live Preview with Zoom/Pan */}
                    <div className="lg:col-span-6 flex items-center justify-center">
                        <Card className="w-full">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-center">Live Preview</CardTitle>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={handleZoomOut}
                                            title="Zoom Out"
                                        >
                                            <ZoomOut className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={handleResetZoom}
                                            title="Reset Zoom"
                                        >
                                            <RotateCw className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={handleZoomIn}
                                            title="Zoom In"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent 
                                className="flex items-center justify-center p-8 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg overflow-hidden relative"
                                style={{ minHeight: '400px' }}
                            >
                                <div
                                    ref={previewRef}
                                    className="relative cursor-move"
                                    style={{
                                        transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                                        transformOrigin: 'center center',
                                        transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                                    }}
                                    onMouseDown={handleMouseDown}
                                    onMouseMove={handleMouseMove}
                                    onMouseUp={handleMouseUp}
                                    onMouseLeave={handleMouseUp}
                                >
                                    {selectedProduct && (
                                        <Shoe
                                            type={selectedProduct.type}
                                            laceColor={laceColor}
                                            soleColor={soleColor}
                                            upperColor={upperColor}
                                            backColor={backColor}
                                            text={textColor}
                                            customText={customText}
                                        />
                                    )}
                                </div>
                                <div className="absolute bottom-4 right-4 flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleExport}
                                        className="flex items-center gap-2"
                                    >
                                        <Download className="w-4 h-4" />
                                        Export
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() => setIsSaveModalOpen(true)}
                                        className="flex items-center gap-2"
                                    >
                                        <Save className="w-4 h-4" />
                                        Save Design
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Panel - Text Customization */}
                    <div className="lg:col-span-3 space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Custom Text</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="custom-text">Add Your Name or Text</Label>
                                    <Input
                                        id="custom-text"
                                        type="text"
                                        placeholder="Enter custom text..."
                                        value={customText}
                                        onChange={(e) => setCustomText(e.target.value)}
                                        maxLength={20}
                                        className="w-full"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        {customText.length}/20 characters
                                    </p>
                                </div>
                                
                                {customText && (
                                    <div className="pt-4 border-t">
                                        <p className="text-sm text-muted-foreground mb-2">
                                            Preview:
                                        </p>
                                        <div 
                                            className="text-sm font-bold uppercase tracking-wider p-3 rounded-md bg-muted/50"
                                            style={{ color: AVAILABLE_COLORS.find(c => c.name === textColor)?.hex }}
                                        >
                                            {customText.toUpperCase()}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t">
                                    <button
                                        onClick={() => setCustomText('')}
                                        className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        Clear Text
                                    </button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setLaceColor('white');
                                        setSoleColor('white');
                                        setUpperColor('red');
                                        setBackColor('black');
                                        setTextColor('black');
                                        setCustomText('');
                                        setMaterial('leather');
                                    }}
                                    className="w-full"
                                >
                                    Reset to Default
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        const randomColor = () => {
                                            const colors = AVAILABLE_COLORS.map(c => c.name);
                                            return colors[Math.floor(Math.random() * colors.length)] as ColorName;
                                        };
                                        setLaceColor(randomColor());
                                        setSoleColor(randomColor());
                                        setUpperColor(randomColor());
                                        setBackColor(randomColor());
                                        setTextColor(randomColor());
                                    }}
                                    className="w-full"
                                >
                                    Random Colors
                                </Button>
                                <Link href="/gallery">
                                    <Button variant="outline" className="w-full">
                                        View Gallery
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <SaveDesignModal
                isOpen={isSaveModalOpen}
                onClose={() => setIsSaveModalOpen(false)}
                onSave={handleSaveDesign}
                isLoading={isSaving}
            />
        </div>
    );
}
