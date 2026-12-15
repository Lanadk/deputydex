"use client"

import React from 'react';
import Image from 'next/image';
import { initiales } from '@/app/(ui)/component-library/_core/utils/format';

export interface AvatarLibProps {
    src?: string;
    name: string;
    size?: 'small' | 'medium' | 'large' | 'picture';
    alt?: string;
}

export const AvatarLib: React.FC<AvatarLibProps> = ({
                                                        src,
                                                        name,
                                                        size = 'medium',
                                                        alt
                                                    }) => {
    const [imageError, setImageError] = React.useState(false);
    const initials = initiales(name);

    const sizeMap = {
        small: { width: 32, height: 32 },
        medium: { width: 48, height: 48 },
        large: { width: 64, height: 64 },
        picture: { width: 160, height: 200 },
    };

    return (
        <div className={`avatar-lib avatar-lib--${size}`}>
            {!src || imageError ? (
                <div className="avatar-lib__initials">
                    {initials}
                </div>
            ) : (
                <Image
                    src={src}
                    alt={alt || name}
                    width={sizeMap[size].width}
                    height={sizeMap[size].height}
                    // L'optimiseur d'images de Next refuse les SVG : servis tels quels.
                    unoptimized={src.endsWith('.svg')}
                    className="avatar-lib__image"
                    onError={() => setImageError(true)}
                />
            )}
        </div>
    );
};