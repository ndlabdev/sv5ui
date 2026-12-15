import { afterEach, describe, expect, it } from 'vitest'
import { defineConfig, getComponentConfig, resetConfig } from './config.js'

const editorDefaults = () => ({
    defaultVariants: { variant: 'outline', size: 'md' },
    slots: {} as Partial<Record<'root' | 'toolbar', string>>
})

afterEach(() => resetConfig())

describe('getComponentConfig', () => {
    it('returns the defaults when nothing is configured', () => {
        const defaults = editorDefaults()
        expect(getComponentConfig('editor', defaults)).toBe(defaults)
    })

    it('merges what defineConfig sets under the same name', () => {
        defineConfig({
            editor: { defaultVariants: { size: 'lg' }, slots: { toolbar: 'gap-2' } }
        })
        expect(getComponentConfig('editor', editorDefaults())).toEqual({
            defaultVariants: { variant: 'outline', size: 'lg' },
            slots: { toolbar: 'gap-2' }
        })
    })

    it('leaves the defaults object untouched', () => {
        const defaults = editorDefaults()
        defineConfig({ editor: { defaultVariants: { size: 'lg' } } })
        getComponentConfig('editor', defaults)
        expect(defaults.defaultVariants.size).toBe('md')
    })

    it('returns the same object for repeated calls', () => {
        const defaults = editorDefaults()
        defineConfig({ editor: { slots: { root: 'p-2' } } })
        expect(getComponentConfig('editor', defaults)).toBe(getComponentConfig('editor', defaults))
    })

    it('keeps separate defaults that share a name apart', () => {
        const first = getComponentConfig('editor', editorDefaults())
        const second = getComponentConfig('editor', {
            defaultVariants: { variant: 'ghost', size: 'sm' },
            slots: {}
        })
        expect(first.defaultVariants.variant).toBe('outline')
        expect(second.defaultVariants.variant).toBe('ghost')
    })

    it('picks up a later defineConfig', () => {
        const defaults = editorDefaults()
        expect(getComponentConfig('editor', defaults).defaultVariants.size).toBe('md')
        defineConfig({ editor: { defaultVariants: { size: 'xl' } } })
        expect(getComponentConfig('editor', defaults).defaultVariants.size).toBe('xl')
    })

    it('returns to the defaults after resetConfig', () => {
        const defaults = editorDefaults()
        defineConfig({ editor: { defaultVariants: { size: 'xl' } } })
        getComponentConfig('editor', defaults)
        resetConfig()
        expect(getComponentConfig('editor', defaults)).toBe(defaults)
    })

    it('ignores configuration set under other names', () => {
        defineConfig({ button: { defaultVariants: { size: 'xl' } } })
        expect(getComponentConfig('editor', editorDefaults()).defaultVariants.size).toBe('md')
    })
})
