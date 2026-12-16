import type { ReactNode } from 'react'

// react-syntax-highlighter dépend de refractor, publié uniquement en ESM.
export function Prism({ children }: { children?: ReactNode }) {
    return <pre>{children}</pre>
}

export const vscDarkPlus = {}
