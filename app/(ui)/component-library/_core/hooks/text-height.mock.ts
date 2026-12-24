/** jsdom ne met rien en page : donne à tous les textes la hauteur `hauteur`, en pixels. */
export function mockTextHeight(hauteur: number) {
    Object.defineProperty(HTMLElement.prototype, "scrollHeight", { configurable: true, get: () => hauteur });
    window.ResizeObserver = class {
        constructor(private readonly callback: ResizeObserverCallback) {}
        observe() {
            this.callback([], this);
        }
        unobserve() {}
        disconnect() {}
    };
}
