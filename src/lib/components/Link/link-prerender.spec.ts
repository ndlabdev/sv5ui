import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import Link from './Link.svelte'

const kit = vi.hoisted(() => ({ url: new URL('http://localhost/docs'), building: false }))

vi.mock('$app/state', () => ({
    page: {
        get url() {
            return kit.url
        }
    }
}))

vi.mock('$app/environment', () => ({
    get building() {
        return kit.building
    }
}))

const isCurrent = (props: Record<string, unknown>) =>
    render(Link, { props: { exact: true, ...props } }).body.includes('aria-current="page"')

describe('Link on a prerendered page', () => {
    beforeEach(() => {
        kit.url = new URL('http://localhost/docs')
        kit.building = true
        Object.defineProperty(kit.url, 'searchParams', {
            get() {
                throw new Error(
                    'Cannot access url.searchParams on a page with prerendering enabled'
                )
            }
        })
    })

    it('renders and marks the current page', () => {
        expect(isCurrent({ href: '/docs' })).toBe(true)
        expect(isCurrent({ href: '/other' })).toBe(false)
    })

    it.each([true, 'partial'])('treats the query as empty with exactQuery %s', (exactQuery) => {
        expect(isCurrent({ href: '/docs', exactQuery })).toBe(true)
        expect(isCurrent({ href: '/docs?tab=one', exactQuery })).toBe(false)
    })
})

describe('Link on a page rendered per request', () => {
    beforeEach(() => {
        kit.url = new URL('http://localhost/docs?tab=one')
        kit.building = false
    })

    it('still compares the query', () => {
        expect(isCurrent({ href: '/docs?tab=one', exactQuery: true })).toBe(true)
        expect(isCurrent({ href: '/docs?tab=two', exactQuery: true })).toBe(false)
        expect(isCurrent({ href: '/docs?tab=two' })).toBe(true)
    })
})
