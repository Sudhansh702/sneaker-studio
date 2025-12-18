import { ShoeType, LaceColor, SoleColor, UpperColor, BackColor, TextColor } from '@/types';
import Image from 'next/image';
import soleImage from './sole.png';
import lacesImage from './laces.png';
import backImage from './back.png';
import bodyImage from './body.png';

// Color mapping utility
const colorMap: Record<string, string> = {
    red: '#EF4444',
    blue: '#3B82F6',
    green: '#10B981',
    yellow: '#FBBF24',
    purple: '#A855F7',
    orange: '#F97316',
    pink: '#EC4899',
    brown: '#92400E',
    black: '#1F2937',
    white: '#FFFFFF',
};

// Helper function to get image path for each part
const getImagePath = (part: string): typeof soleImage | null => {
    switch (part) {
        case 'sole':
            return soleImage;
        case 'laces':
            return lacesImage;
        case 'back':
            return backImage;
        case 'body':
        case 'upper':
            return bodyImage;
        default:
            return null;
    }
};

// Helper function to generate CSS filter for colorization
// This converts the base image color to the target color using CSS filters
// Assumes base images are neutral/gray - adjust hue-rotate based on target color
const getColorFilter = (color: string): string => {
    // Hue rotation values to shift from neutral/gray to target color
    // These values assume the base image is neutral gray
    const hueRotations: Record<string, number> = {
        red: 0,
        orange: 20,
        yellow: 50,
        green: 120,
        blue: 240,
        purple: 280,
        pink: 340,
        brown: 30,
        black: 0,
        white: 0,
    };

    // Increased saturation for more vibrant colors
    const saturations: Record<string, number> = {
        red: 300,
        orange: 300,
        yellow: 350,
        green: 300,
        blue: 300,
        purple: 300,
        pink: 300,
        brown: 200,
        black: 0,
        white: 0,
    };

    // Increased brightness for more visible colors
    const brightnesses: Record<string, number> = {
        red: 130,
        orange: 130,
        yellow: 150,
        green: 130,
        blue: 130,
        purple: 130,
        pink: 140,
        brown: 90,
        black: 20,
        white: 300,
    };

    // Increased contrast for sharper colors
    const contrasts: Record<string, number> = {
        red: 1.5,
        orange: 1.5,
        yellow: 1.6,
        green: 1.5,
        blue: 1.5,
        purple: 1.5,
        pink: 1.5,
        brown: 1.3,
        black: 2.0,
        white: 1.3,
    };

    // For black and white, we need special handling
    if (color === 'black') {
        return 'brightness(0.2) contrast(2.0) saturate(0)';
    }
    if (color === 'white') {
        return 'brightness(3.0) contrast(1.3) saturate(0)';
    }

    const hue = hueRotations[color] || 0;
    const sat = saturations[color] || 300;
    const bright = brightnesses[color] || 130;
    const contrast = contrasts[color] || 1.5;

    // Combine filters for colorization with higher intensity
    // Using sepia first to convert to sepia tone, then hue-rotate to target color
    // Increased saturation and brightness for more vibrant colors
    return `sepia(100%) hue-rotate(${hue}deg) saturate(${sat}%) brightness(${bright}%) contrast(${contrast})`;
};

export default function Shoe(props: {
    type: ShoeType;
    laceColor: LaceColor;
    soleColor: SoleColor;
    upperColor: UpperColor;
    backColor: BackColor;
    text: TextColor;
    customText?: string;
}) {
    const { type, laceColor, soleColor, upperColor, backColor, text, customText } = props;

    // Check if we should use images (when PNG files are added)
    const useImages = true; // Set to true when PNG images are ready

    return (
        <div className="relative w-80 h-64 flex items-center justify-center">
            {/* Background - visible for all shoe colors */}
            <div 
                className="absolute inset-0 rounded-lg"
                style={{
                    background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 50%, #f5f7fa 100%)',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)',
                    border: '1px solid rgba(0,0,0,0.05)'
                }}
            />
            {/* Subtle pattern overlay */}
            <div 
                className="absolute inset-0 rounded-lg opacity-30"
                style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.05) 1px, transparent 0)',
                    backgroundSize: '20px 20px'
                }}
            />
            {/* Shoe Container */}
            <div className="relative w-full h-full flex items-center justify-center z-10">
                {/* Sole Layer - Bottom */}
                {useImages ? (() => {
                    const soleImg = getImagePath('sole');
                    return soleImg ? (
                        <div className="absolute inset-0 flex items-center justify-center z-0">
                            <div className="relative w-full h-full">
                                <div 
                                    className="absolute inset-0"
                                    style={{ 
                                        backgroundColor: colorMap[soleColor],
                                        WebkitMaskImage: `url(${typeof soleImg === 'string' ? soleImg : soleImg.src})`,
                                        maskImage: `url(${typeof soleImg === 'string' ? soleImg : soleImg.src})`,
                                        WebkitMaskSize: 'contain',
                                        maskSize: 'contain',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskPosition: 'center',
                                        maskPosition: 'center'
                                    }}
                                />
                            </div>
                        </div>
                    ) : null;
                })() : (
                    <div
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[85%] h-[35%] rounded-t-[60%] rounded-b-[40%]"
                        style={{
                            backgroundColor: colorMap[soleColor],
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3), inset 0 2px 4px rgba(0,0,0,0.2)',
                            clipPath: 'polygon(5% 0%, 95% 0%, 100% 20%, 100% 100%, 0% 100%, 0% 20%)',
                        }}
                    >
                        {/* Sole texture lines */}
                        <div className="absolute bottom-0 w-full h-[30%] flex justify-around items-end pb-1">
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    className="w-[2px] h-[60%] rounded-full opacity-30"
                                    style={{ backgroundColor: colorMap[soleColor] === '#FFFFFF' ? '#000' : '#000' }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Upper Layer - Main Body */}
                {useImages ? (() => {
                    const bodyImg = getImagePath('body');
                    return bodyImg ? (
                        <div className="absolute inset-0 flex items-center justify-center z-2">
                            <div className="relative w-full h-full">
                                <div 
                                    className="absolute inset-0"
                                    style={{ 
                                        backgroundColor: colorMap[upperColor],
                                        WebkitMaskImage: `url(${typeof bodyImg === 'string' ? bodyImg : bodyImg.src})`,
                                        maskImage: `url(${typeof bodyImg === 'string' ? bodyImg : bodyImg.src})`,
                                        WebkitMaskSize: 'contain',
                                        maskSize: 'contain',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskPosition: 'center',
                                        maskPosition: 'center'
                                    }}
                                />
                            </div>
                        </div>
                    ) : null;
                })() : (
                    <div
                        className="absolute bottom-[35%] left-1/2 -translate-x-1/2 w-[75%] h-[55%] rounded-t-[45%] rounded-b-[20%]"
                        style={{
                            backgroundColor: colorMap[upperColor],
                            boxShadow: '0 2px 8px rgba(0,0,0,0.25), inset -2px 0 4px rgba(0,0,0,0.1)',
                            clipPath: 'polygon(8% 0%, 92% 0%, 100% 15%, 100% 85%, 95% 100%, 5% 100%, 0% 85%, 0% 15%)',
                        }}
                    >
                        {/* Toe cap */}
                        <div
                            className="absolute top-[15%] left-[5%] w-[30%] h-[25%] rounded-full opacity-80"
                            style={{
                                backgroundColor: colorMap[upperColor] === '#FFFFFF' ? '#E5E7EB' : 'rgba(255,255,255,0.1)',
                            }}
                        />
                        
                        {/* Side panel */}
                        <div
                            className="absolute top-[25%] right-[8%] w-[25%] h-[50%] rounded-lg opacity-60"
                            style={{
                                backgroundColor: colorMap[upperColor] === '#FFFFFF' ? '#D1D5DB' : 'rgba(0,0,0,0.1)',
                            }}
                        />
                    </div>
                )}

                {/* Back Layer - Heel */}
                {useImages ? (() => {
                    const backImg = getImagePath('back');
                    return backImg ? (
                        <div className="absolute inset-0 flex items-center justify-center z-1">
                            <div className="relative w-full h-full">
                                <div 
                                    className="absolute inset-0"
                                    style={{ 
                                        backgroundColor: colorMap[backColor],
                                        WebkitMaskImage: `url(${typeof backImg === 'string' ? backImg : backImg.src})`,
                                        maskImage: `url(${typeof backImg === 'string' ? backImg : backImg.src})`,
                                        WebkitMaskSize: 'contain',
                                        maskSize: 'contain',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskPosition: 'center',
                                        maskPosition: 'center'
                                    }}
                                />
                            </div>
                        </div>
                    ) : null;
                })() : (
                    <div
                        className="absolute bottom-[35%] right-[12%] w-[20%] h-[50%] rounded-t-[30%] rounded-b-[10%]"
                        style={{
                            backgroundColor: colorMap[backColor],
                            boxShadow: '0 2px 6px rgba(0,0,0,0.2), inset 2px 0 4px rgba(0,0,0,0.1)',
                            clipPath: 'polygon(20% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 30%)',
                        }}
                    >
                        {/* Heel tab */}
                        <div className="absolute top-[10%] right-[15%] w-[40%] h-[15%] rounded-full opacity-50" style={{ backgroundColor: colorMap[backColor] === '#FFFFFF' ? '#000' : '#fff' }} />
                    </div>
                )}

                {/* Laces Layer - On Top */}
                {useImages ? (() => {
                    const lacesImg = getImagePath('laces');
                    return lacesImg ? (
                        <div className="absolute inset-0 flex items-center justify-center z-3">
                            <div className="relative w-full h-full">
                                <div 
                                    className="absolute inset-0"
                                    style={{ 
                                        backgroundColor: colorMap[laceColor],
                                        WebkitMaskImage: `url(${typeof lacesImg === 'string' ? lacesImg : lacesImg.src})`,
                                        maskImage: `url(${typeof lacesImg === 'string' ? lacesImg : lacesImg.src})`,
                                        WebkitMaskSize: 'contain',
                                        maskSize: 'contain',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskPosition: 'center',
                                        maskPosition: 'center'
                                    }}
                                />
                            </div>
                        </div>
                    ) : null;
                })() : (
                    <div className="absolute bottom-[50%] left-1/2 -translate-x-1/2 w-[60%] h-[35%]">
                        {/* Lace holes */}
                        <div className="absolute top-0 left-0 w-full h-full">
                            {[...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className="absolute w-3 h-3 rounded-full border-2"
                                    style={{
                                        top: `${15 + i * 12}%`,
                                        left: i % 2 === 0 ? '15%' : '75%',
                                        borderColor: colorMap[upperColor] === '#FFFFFF' ? '#9CA3AF' : 'rgba(0,0,0,0.3)',
                                        backgroundColor: colorMap[upperColor],
                                    }}
                                />
                            ))}
                        </div>

                        {/* Laces */}
                        <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                            {/* Left lace */}
                            <path
                                d="M 15 20 Q 20 30, 15 40 Q 20 50, 15 60 Q 20 70, 15 80"
                                stroke={colorMap[laceColor]}
                                strokeWidth="1.5"
                                fill="none"
                                strokeLinecap="round"
                            />
                            {/* Right lace */}
                            <path
                                d="M 85 20 Q 80 30, 85 40 Q 80 50, 85 60 Q 80 70, 85 80"
                                stroke={colorMap[laceColor]}
                                strokeWidth="1.5"
                                fill="none"
                                strokeLinecap="round"
                            />
                            {/* Cross laces */}
                            <path
                                d="M 15 30 Q 50 35, 85 30 M 15 50 Q 50 45, 85 50 M 15 70 Q 50 65, 85 70"
                                stroke={colorMap[laceColor]}
                                strokeWidth="1.2"
                                fill="none"
                                strokeLinecap="round"
                            />
                        </svg>

                        {/* Lace bow/knot */}
                        <div
                            className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-4 h-4 rounded-full"
                            style={{
                                backgroundColor: colorMap[laceColor],
                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                            }}
                        />
                    </div>
                )}

                {/* Text/Branding Layer */}
                <div className="absolute top-[20%] left-[10%] z-10">
                    <div
                        className="text-xs font-bold uppercase tracking-wider drop-shadow-md"
                        style={{ color: colorMap[text] }}
                    >
                        {customText ? customText.toUpperCase() : (
                            <>
                                {type === 'air-max' && 'AIR MAX'}
                                {type === 'jordan' && 'JORDAN'}
                                {type === 'nike' && 'NIKE'}
                                {type === 'adidas' && 'ADIDAS'}
                            </>
                        )}
                    </div>
                </div>

                {/* Shoe shadow */}
                <div
                    className="absolute bottom-[-5%] left-1/2 -translate-x-1/2 w-[80%] h-[15%] rounded-full blur-md opacity-30"
                    style={{ backgroundColor: '#000' }}
                />
            </div>
        </div>
    );
}