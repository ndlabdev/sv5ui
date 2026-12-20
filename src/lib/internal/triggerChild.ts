import type { Attachment } from 'svelte/attachments'

const FOCUSABLE =
    'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

type TriggerProps = Record<string, unknown>
type ForwardedEvent = 'focus' | 'blur'

export function findFocusableChild(wrapper: HTMLElement): HTMLElement | null {
    return wrapper.querySelector<HTMLElement>(FOCUSABLE)
}

export function wrapperProps(
    props: TriggerProps,
    moved: readonly string[],
    hasChild: boolean
): TriggerProps {
    if (!hasChild) return props
    const result: TriggerProps = { ...props, tabindex: undefined }
    for (const name of moved) delete result[name]
    return result
}

function mergedValue(name: string, previous: string | null, value: unknown): string | null {
    if (value === undefined || value === null || value === false) return previous
    const next = String(value)
    if (name !== 'aria-describedby' || !previous) return next
    return previous.split(/\s+/).includes(next) ? previous : `${previous} ${next}`
}

export function forwardTrigger(
    props: TriggerProps,
    moved: readonly string[],
    events: readonly ForwardedEvent[],
    onChild: (child: HTMLElement | null) => void
): Attachment<HTMLElement> {
    return (wrapper) => {
        const child = findFocusableChild(wrapper)
        onChild(child)
        if (!child) return

        const previous = new Map(moved.map((name) => [name, child.getAttribute(name)]))
        for (const name of moved) {
            const value = mergedValue(name, previous.get(name) ?? null, props[name])
            if (value === null) child.removeAttribute(name)
            else child.setAttribute(name, value)
        }

        const listeners = events
            .map((type) => [type, props[`on${type}`]] as const)
            .filter((entry): entry is readonly [ForwardedEvent, EventListener] => {
                return typeof entry[1] === 'function'
            })
        for (const [type, listener] of listeners) child.addEventListener(type, listener)

        return () => {
            for (const [type, listener] of listeners) child.removeEventListener(type, listener)
            for (const [name, value] of previous) {
                if (value === null) child.removeAttribute(name)
                else child.setAttribute(name, value)
            }
        }
    }
}
