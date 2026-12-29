import React from "react";
import type { RenderHookOptions, RenderOptions } from "@testing-library/react";
import { LanaProvider } from "@/app/(ui)/providers/lana-provider";

// Le chemin complet évite que jest.config.ts redirige cet import vers ce fichier.
const rtl = jest.requireActual<typeof import("@testing-library/react")>("@testing-library/react/dist/index.js");

type Wrapper = React.JSXElementConstructor<{ children: React.ReactNode }>;

/** Rend dans le fournisseur de libellés du site : les composants de lana-ui sont en français, comme en production. */
function withLana(Inner?: Wrapper) {
    return function LanaWrapper({ children }: { children: React.ReactNode }) {
        return <LanaProvider>{Inner ? <Inner>{children}</Inner> : children}</LanaProvider>;
    };
}

module.exports = {
    ...rtl,
    render: (ui: React.ReactNode, options: RenderOptions = {}) => rtl.render(ui, { ...options, wrapper: withLana(options.wrapper) }),
    renderHook: <Result, Props>(callback: (props: Props) => Result, options: RenderHookOptions<Props> = {}) =>
        rtl.renderHook(callback, { ...options, wrapper: withLana(options.wrapper) }),
};
