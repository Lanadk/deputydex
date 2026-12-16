import '@testing-library/jest-dom'

// L'app fournit LanaUIProvider (libellés français, fr-FR) dans le layout racine : les tests rendent avec le même contexte.
jest.mock('@testing-library/react', () => {
    const actual = jest.requireActual<typeof import('@testing-library/react')>('@testing-library/react')
    const { createElement } = jest.requireActual<typeof import('react')>('react')
    const { LanaUIProvider, LANA_LABELS_FR } = jest.requireActual<typeof import('lana-ui')>('lana-ui')
    type Wrapper = React.JSXElementConstructor<{ children: React.ReactNode }>

    const withLana = (Inner?: Wrapper): Wrapper =>
        function LanaTestWrapper({ children }: { children: React.ReactNode }) {
            const content = Inner ? createElement(Inner, null, children) : children
            return createElement(LanaUIProvider, { base: LANA_LABELS_FR, locale: 'fr-FR', children: content })
        }

    return {
        ...actual,
        render: ((ui: React.ReactElement, options?: import('@testing-library/react').RenderOptions) =>
            actual.render(ui, { ...options, wrapper: withLana(options?.wrapper) })) as typeof actual.render,
        renderHook: ((hook: (props: unknown) => unknown, options?: import('@testing-library/react').RenderHookOptions<unknown>) =>
            actual.renderHook(hook, { ...options, wrapper: withLana(options?.wrapper) })) as typeof actual.renderHook,
    }
})
