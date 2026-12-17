import React from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

interface BaseLayoutLibProps {
    className?: string;
    children: React.ReactNode;
    /** Sans marges en mobile (contenu bord à bord), marges habituelles à partir de `sm` */
    bleedOnMobile?: boolean;
}

export const BaseLayout: React.FC<BaseLayoutLibProps> = ({ className, children, bleedOnMobile = false }) => {
    const marges = bleedOnMobile ? "sm:px-6 sm:py-6 lg:px-8 lg:py-10" : "px-4 py-6 sm:px-6 lg:px-8 lg:py-10";
    return (
        <div className={cn("min-h-screen bg-main", className)}>
            <div className={`mx-auto max-w-screen-2xl ${marges}`}>
                {children}
            </div>
        </div>
    );
};
