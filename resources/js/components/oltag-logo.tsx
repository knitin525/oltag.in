import React from 'react';

interface OltagLogoProps {
    variant?: 'dark' | 'light';
    className?: string;
}

export function OltagLogo({ variant = 'dark', className = 'h-9 w-auto' }: OltagLogoProps) {
    // 'dark' variant is for dark navy backgrounds (white "Ol" + #3BC1C6 "tag")
    // 'light' variant is for light/white backgrounds (charcoal #272827 "Ol" + #3BC1C6 "tag")
    const src = variant === 'dark' ? '/images/logo%20oltag.in-white.png' : '/images/oltag-logo-light.png';

    return (
        <span className="inline-flex items-center px-1 py-0.5">
            <img
                src={src}
                alt="Oltag Digital"
                className={`object-contain aspect-[1024/503] ${className}`}
                loading="eager"
            />
        </span>
    );
}
