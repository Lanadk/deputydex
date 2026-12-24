import React from "react";

export function Bloc({ id, titre, sousTitre, children }: Readonly<{ id?: string; titre: string; sousTitre?: string; children: React.ReactNode }>) {
    return (
        <section id={id} className="chart-lib scroll-mt-20">
            <div className="chart-lib__header">
                <h3 className="chart-lib__title">{titre}</h3>
                {sousTitre && <div className="chart-lib__subtitle">{sousTitre}</div>}
            </div>
            <div className="chart-lib__body">{children}</div>
        </section>
    );
}
