import { describe, expect, it } from 'vitest'
import { render } from 'svelte/server'
import Icon from './Icon.svelte'
import type { BundledIconCollection } from './icon.types.js'
import { bundledIcons } from './bundled.js'
import { registerIcons } from './register.js'
import { editorIcons } from '../Editor/editor.icons.js'
import { iconsDefaults } from '../../config.js'

const toNames = (collections: BundledIconCollection[]) =>
    collections.flatMap((collection) =>
        Object.keys(collection.icons).map((name) => `${collection.prefix}:${name}`)
    )

const bundledNames = toNames(bundledIcons)
const editorNames = toNames(editorIcons)

const componentSources = import.meta.glob<string>(
    ['../**/*.{svelte,ts}', '!../**/*.spec.ts', '!../**/*.types.ts'],
    { query: '?raw', import: 'default', eager: true }
)

const hardCodedNames = (inEditor: boolean) => [
    ...new Set(
        Object.entries(componentSources)
            .filter(([path]) => path.startsWith('../Editor/') === inEditor)
            .flatMap(([, source]) => source.split('\n'))
            .filter((line) => !/^\s*(\*|\/\/)/.test(line))
            .flatMap((line) => line.match(/(?<=['"`])lucide:[a-z0-9-]+(?=['"`])/g) ?? [])
    )
]

describe('Icon SSR', () => {
    describe('bundled defaults', () => {
        it('covers every icon in iconsDefaults', () => {
            const missing = [...new Set(Object.values(iconsDefaults))].filter(
                (name) => !bundledNames.includes(name)
            )

            expect(missing).toEqual([])
        })

        it('covers every icon hard-coded in a component', () => {
            const names = hardCodedNames(false)

            expect(names).toContain('lucide:calendar')
            expect(names.filter((name) => !bundledNames.includes(name))).toEqual([])
        })

        it('covers every icon hard-coded in the Editor', () => {
            const names = hardCodedNames(true)
            const available = [...bundledNames, ...editorNames]

            expect(names).toContain('lucide:bold')
            expect(names.filter((name) => !available.includes(name))).toEqual([])
        })

        it('keeps Editor-only icons out of the shared bundle', () => {
            expect(editorNames.filter((name) => bundledNames.includes(name))).toEqual([])
            expect(bundledNames).not.toContain('lucide:bold')
        })

        it.each(bundledNames)('renders %s inline during SSR', (name) => {
            const { body } = render(Icon, { props: { name } })

            expect(body).toContain('<svg')
            expect(body).toMatch(/<(path|circle|rect|g|line|polyline|polygon|ellipse)\b/)
        })

        it('resolves without any network request', () => {
            const fetchSpy = () => {
                throw new Error('Icon triggered a network request during SSR')
            }
            const original = globalThis.fetch

            globalThis.fetch = fetchSpy as unknown as typeof fetch

            try {
                const { body } = render(Icon, { props: { name: iconsDefaults.loading } })

                expect(body).toContain('<svg')
            } finally {
                globalThis.fetch = original
            }
        })
    })

    describe('registerIcons', () => {
        it('makes an icon render inline during SSR', () => {
            const name = 'test-ssr:square'
            const before = render(Icon, { props: { name } }).body

            registerIcons({ [name]: { body: '<path d="M0 0h16v16H0z"/>' } })
            const after = render(Icon, { props: { name } }).body

            expect(before).not.toContain('<svg')
            expect(after).toContain('<path d="M0 0h16v16H0z"/>')
            expect(after).toContain('viewBox="0 0 16 16"')
        })

        it('keeps the size of the icon data', () => {
            registerIcons({
                'test-ssr:wide': { body: '<path d="M0 0h32v16H0z"/>', width: 32, height: 16 }
            })

            expect(render(Icon, { props: { name: 'test-ssr:wide' } }).body).toContain(
                'viewBox="0 0 32 16"'
            )
        })

        it('leaves the bundled icons in place', () => {
            registerIcons({ 'lucide:test-only': { body: '<path d="M1 1"/>' } })

            expect(render(Icon, { props: { name: iconsDefaults.close } }).body).toContain('<svg')
        })

        it('throws on a name that is not "collection:icon-name"', () => {
            expect(() => registerIcons({ house: { body: '<path/>' } })).toThrow(/"house"/)
        })
    })

    describe('non-bundled icons', () => {
        it('renders nothing during SSR and defers to the Iconify API on the client', () => {
            const { body } = render(Icon, { props: { name: 'lucide:this-icon-does-not-exist' } })

            expect(body).not.toContain('<svg')
        })
    })
})
