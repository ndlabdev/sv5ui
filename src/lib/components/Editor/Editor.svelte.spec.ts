import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-svelte'
import Editor from './Editor.svelte'
import { withoutUnsafeImages } from './editor.extensions.js'
import type { EditorApi } from './editor.types.js'

describe('Editor', () => {
    const getRoot = (container: Element) => container.firstElementChild as HTMLElement
    const getToolbar = (container: Element) =>
        container.querySelector('[role="toolbar"]') as HTMLElement | null
    const getToolbarButtons = (container: Element) =>
        container.querySelectorAll(
            '[role="toolbar"] button[data-action]'
        ) as NodeListOf<HTMLButtonElement>
    const getContent = (container: Element) =>
        container.querySelector('[data-editor-content]') as HTMLElement | null
    const getProseMirror = (container: Element) =>
        container.querySelector('.ProseMirror') as HTMLElement | null
    const getFooter = (container: Element) =>
        container.querySelector('[data-editor-footer]') as HTMLElement | null
    const getBubble = (container: Element) =>
        container.querySelector('[data-editor-bubble]') as HTMLElement | null

    // ==================== RENDERING ====================

    describe('rendering', () => {
        it('renders root element', () => {
            const { container } = render(Editor, {})
            expect(getRoot(container)).not.toBeNull()
        })

        it('renders the content area immediately (SSR-safe placeholder)', () => {
            const { container } = render(Editor, {})
            expect(getContent(container)).not.toBeNull()
        })

        it('mounts Tiptap into the content area client-side', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                expect(getProseMirror(container)).not.toBeNull()
            })
        })

        it('renders default toolbar', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                expect(getToolbar(container)).not.toBeNull()
                expect(getToolbarButtons(container).length).toBeGreaterThan(5)
            })
        })

        it('renders custom toolbar config', async () => {
            const { container } = render(Editor, {
                toolbar: ['bold', 'italic']
            })
            await vi.waitFor(() => {
                const buttons = getToolbarButtons(container)
                expect(buttons.length).toBe(2)
                expect(buttons[0].getAttribute('data-action')).toBe('bold')
                expect(buttons[1].getAttribute('data-action')).toBe('italic')
            })
        })

        it('hides toolbar when toolbar={false}', async () => {
            const { container } = render(Editor, { toolbar: false })
            await vi.waitFor(() => {
                expect(getProseMirror(container)).not.toBeNull()
            })
            expect(getToolbar(container)).toBeNull()
        })

        it('renders separator markers in toolbar', async () => {
            const { container } = render(Editor, {
                toolbar: ['bold', '|', 'italic']
            })
            await vi.waitFor(() => {
                const sep = container.querySelector('[role="toolbar"] [aria-hidden="true"]')
                expect(sep).not.toBeNull()
            })
        })
    })

    // ==================== CONTENT I/O ====================

    describe('content I/O', () => {
        it('renders initial value as HTML', async () => {
            const { container } = render(Editor, { value: '<p>Hello World</p>' })
            await vi.waitFor(() => {
                expect(getProseMirror(container)?.textContent).toContain('Hello World')
            })
        })

        it('renders placeholder via data attribute', async () => {
            const { container } = render(Editor, { placeholder: 'Write here...' })
            await vi.waitFor(() => {
                const pm = getProseMirror(container)
                const p = pm?.querySelector('[data-placeholder]')
                expect(p).not.toBeNull()
                expect(p?.getAttribute('data-placeholder')).toBe('Write here...')
            })
        })

        it('accepts initial JSON content', async () => {
            const { container } = render(Editor, {
                output: 'json',
                value: {
                    type: 'doc',
                    content: [
                        {
                            type: 'paragraph',
                            content: [{ type: 'text', text: 'From JSON' }]
                        }
                    ]
                }
            })
            await vi.waitFor(() => {
                expect(getProseMirror(container)?.textContent).toContain('From JSON')
            })
        })

        it('applies an external value change after the editor has emitted (echo-dedup stays correct)', async () => {
            let api: EditorApi | undefined
            const screen = render(Editor, {
                value: '<p>start</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            api!.insert(' edited')
            await vi.waitFor(() => {
                expect(getProseMirror(screen.container)?.textContent).toContain('edited')
            })
            await screen.rerender({ value: '<p>external</p>' })
            await vi.waitFor(() => {
                expect(getProseMirror(screen.container)?.textContent).toContain('external')
            })
        })

        it('treats output as fixed at mount (changing the prop later has no effect)', async () => {
            let api: EditorApi | undefined
            const screen = render(Editor, {
                output: 'html',
                value: '<p>hi</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            expect(typeof api!.getValue()).toBe('string')
            await screen.rerender({ output: 'json', value: '<p>hi</p>' })
            expect(typeof api!.getValue()).toBe('string')
        })
    })

    // ==================== EDITABILITY ====================

    describe('editability', () => {
        it('marks content as readonly via aria when readonly={true}', async () => {
            const { container } = render(Editor, { readonly: true })
            await vi.waitFor(() => {
                expect(getContent(container)?.getAttribute('aria-readonly')).toBe('true')
            })
        })

        it('marks content as disabled via aria when disabled={true}', async () => {
            const { container } = render(Editor, { disabled: true })
            await vi.waitFor(() => {
                expect(getContent(container)?.getAttribute('aria-disabled')).toBe('true')
            })
            expect(getRoot(container).getAttribute('data-disabled')).toBe('true')
        })

        it('ProseMirror contenteditable is false when readonly', async () => {
            const { container } = render(Editor, { readonly: true })
            await vi.waitFor(() => {
                const pm = getProseMirror(container)
                expect(pm?.getAttribute('contenteditable')).toBe('false')
            })
        })

        it('ProseMirror contenteditable is true by default', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                const pm = getProseMirror(container)
                expect(pm?.getAttribute('contenteditable')).toBe('true')
            })
        })
    })

    // ==================== TOOLBAR ====================

    describe('toolbar interactions', () => {
        it('toolbar buttons have aria-label', async () => {
            const { container } = render(Editor, { toolbar: ['bold'] })
            await vi.waitFor(() => {
                const btn = getToolbarButtons(container)[0]
                expect(btn?.getAttribute('aria-label')).toBe('Bold')
            })
        })

        it('toolbar has role="toolbar"', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                expect(getToolbar(container)?.getAttribute('role')).toBe('toolbar')
            })
        })

        it('clicking bold makes selection bold (then state reflects)', async () => {
            let api: EditorApi | undefined
            const props = {
                value: '<p>hello</p>',
                toolbar: ['bold'] as ('bold' | '|')[],
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            }
            const { container } = render(Editor, props)
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            api?.editor?.commands.selectAll()
            const btn = getToolbarButtons(container)[0]
            await btn.click()
            await vi.waitFor(() => {
                expect(api?.state.active.bold).toBe(true)
                expect(btn.getAttribute('data-active')).toBe('true')
            })
        })

        it('undo button disabled when no history', async () => {
            const { container } = render(Editor, { toolbar: ['undo'] })
            await vi.waitFor(() => {
                const btn = getToolbarButtons(container)[0]
                expect(btn.hasAttribute('disabled')).toBe(true)
            })
        })
    })

    // ==================== FOOTER / COUNT ====================

    describe('character count footer', () => {
        it('renders footer when showCount={true}', async () => {
            const { container } = render(Editor, { showCount: true })
            await vi.waitFor(() => {
                expect(getFooter(container)).not.toBeNull()
            })
        })

        it('renders footer when maxLength is provided', async () => {
            const { container } = render(Editor, { maxLength: 100 })
            await vi.waitFor(() => {
                expect(getFooter(container)).not.toBeNull()
                expect(getFooter(container)?.textContent).toContain('/')
                expect(getFooter(container)?.textContent).toContain('100')
            })
        })

        it('omits footer by default', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                expect(getContent(container)).not.toBeNull()
            })
            expect(getFooter(container)).toBeNull()
        })
    })

    // ==================== BUBBLE MENU ====================

    describe('bubble menu', () => {
        it('renders bubble menu element when bubbleMenu={true}', async () => {
            const { container } = render(Editor, { bubbleMenu: true })
            await vi.waitFor(() => {
                expect(getBubble(container)).not.toBeNull()
            })
        })

        it('omits bubble menu when bubbleMenu={false}', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                expect(getContent(container)).not.toBeNull()
            })
            expect(getBubble(container)).toBeNull()
        })

        it('default bubble buttons include bold, italic, link', async () => {
            const { container } = render(Editor, { bubbleMenu: true })
            await vi.waitFor(() => {
                const buttons = getBubble(container)?.querySelectorAll('button[data-action]')
                expect(buttons?.length).toBe(3)
                const actions = Array.from(buttons ?? []).map((b) => b.getAttribute('data-action'))
                expect(actions).toEqual(['bold', 'italic', 'link'])
            })
        })
    })

    // ==================== IMPERATIVE API ====================

    describe('imperative API', () => {
        it('exposes api via bind:api', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => {
                expect(api).toBeDefined()
                expect(typeof api?.focus).toBe('function')
                expect(typeof api?.run).toBe('function')
                expect(typeof api?.clear).toBe('function')
            })
        })

        it('api.setValue updates content', async () => {
            let api: EditorApi | undefined
            const { container } = render(Editor, {
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            api?.setValue('<p>Programmatic content</p>')
            await vi.waitFor(() => {
                expect(getProseMirror(container)?.textContent).toContain('Programmatic content')
            })
        })

        it('api.clear empties the editor', async () => {
            let api: EditorApi | undefined
            const { container } = render(Editor, {
                value: '<p>Some text</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            api?.clear()
            await vi.waitFor(() => {
                expect(getProseMirror(container)?.textContent).not.toContain('Some text')
            })
        })

        it('api.getValue returns HTML by default', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                value: '<p>Hello</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const html = api?.getValue() as string
            expect(html).toContain('Hello')
        })

        it('api.getValue("json") returns Tiptap JSON', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                value: '<p>JSON test</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const json = api?.getValue('json')
            expect(json).toMatchObject({ type: 'doc' })
        })

        it('does NOT recreate the editor instance when value changes (typing regression)', async () => {
            let api: EditorApi | undefined
            const props = {
                value: '<p>start</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            }
            render(Editor, props)
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const ed = api!.editor!
            ed.commands.insertContent('a')
            ed.commands.insertContent('b')
            ed.commands.insertContent('c')
            await new Promise((r) => setTimeout(r, 50))
            expect(api!.editor).toBe(ed)
            expect(ed.isDestroyed).toBe(false)
        })

        it('api.run toggles a mark', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                value: '<p>test</p>',
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            api?.editor?.commands.selectAll()
            api?.run('italic')
            await vi.waitFor(() => {
                expect(api?.state.active.italic).toBe(true)
            })
        })
    })

    // ==================== VISUAL VARIANTS ====================

    describe('variants', () => {
        it('applies sm size', () => {
            const { container } = render(Editor, { size: 'sm' })
            expect(getContent(container)?.className).toContain('text-sm')
        })

        it('applies lg size', () => {
            const { container } = render(Editor, { size: 'lg' })
            expect(getContent(container)?.className).toContain('text-base')
        })

        it('applies color focus ring', () => {
            const { container } = render(Editor, { color: 'success' })
            expect(getRoot(container).className).toContain('focus-within:ring-success')
        })

        it('applies sticky toolbar', async () => {
            const { container } = render(Editor, { stickyToolbar: true })
            await vi.waitFor(() => {
                expect(getToolbar(container)?.className).toContain('sticky')
            })
        })
    })

    // ==================== PHASE 2: IMAGE ====================

    describe('image extension (Phase 2)', () => {
        it('renders hidden file input when image={true}', async () => {
            const { container } = render(Editor, { image: true })
            await vi.waitFor(() => {
                expect(container.querySelector('[data-editor-image-input]')).not.toBeNull()
            })
        })

        it('omits file input when image={false}', async () => {
            const { container } = render(Editor, {})
            await vi.waitFor(() => {
                expect(getContent(container)).not.toBeNull()
            })
            expect(container.querySelector('[data-editor-image-input]')).toBeNull()
        })

        it('image toolbar action renders when configured', async () => {
            const { container } = render(Editor, { image: true, toolbar: ['image'] })
            await vi.waitFor(() => {
                const btn = container.querySelector('button[data-action="image"]')
                expect(btn).not.toBeNull()
            })
        })

        const selectFile = (container: Element) => {
            const input = container.querySelector('[data-editor-image-input]') as HTMLInputElement
            const dt = new DataTransfer()
            dt.items.add(new File(['x'], 'x.png', { type: 'image/png' }))
            input.files = dt.files
            input.dispatchEvent(new Event('change', { bubbles: true }))
        }

        it('blocks an unsafe image src returned by onImageUpload', async () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
            const { container } = render(Editor, {
                image: true,
                onImageUpload: async () => 'javascript:alert(1)'
            })
            await vi.waitFor(() => expect(container.querySelector('.ProseMirror')).not.toBeNull())
            selectFile(container)
            await vi.waitFor(() => expect(warn).toHaveBeenCalled())
            expect(container.querySelector('img')).toBeNull()
            warn.mockRestore()
        })

        it('inserts an image for a safe https src from onImageUpload', async () => {
            const { container } = render(Editor, {
                image: true,
                onImageUpload: async () => 'https://example.com/a.png'
            })
            await vi.waitFor(() => expect(container.querySelector('.ProseMirror')).not.toBeNull())
            selectFile(container)
            await vi.waitFor(() => {
                expect(container.querySelector('img')).not.toBeNull()
            })
        })

        it('calls onImageUploadError when the upload rejects', async () => {
            const onImageUploadError = vi.fn()
            const { container } = render(Editor, {
                image: true,
                onImageUpload: async () => {
                    throw new Error('upload failed')
                },
                onImageUploadError
            })
            await vi.waitFor(() => expect(container.querySelector('.ProseMirror')).not.toBeNull())
            selectFile(container)
            await vi.waitFor(() => expect(onImageUploadError).toHaveBeenCalled())
        })
    })

    // ==================== PHASE 2: TABLES ====================

    describe('table extension (Phase 2)', () => {
        it('table toolbar action renders when configured', async () => {
            const { container } = render(Editor, { tables: true, toolbar: ['table'] })
            await vi.waitFor(() => {
                const btn = container.querySelector('button[data-action="table"]')
                expect(btn).not.toBeNull()
            })
        })

        it('clicking table button opens dimension picker', async () => {
            const { container } = render(Editor, { tables: true, toolbar: ['table'] })
            await vi.waitFor(() => {
                expect(container.querySelector('.ProseMirror')).not.toBeNull()
                const btn = container.querySelector(
                    'button[data-action="table"]'
                ) as HTMLButtonElement | null
                expect(btn).not.toBeNull()
                expect(btn!.disabled).toBe(false)
            })
            const btn = container.querySelector('button[data-action="table"]') as HTMLButtonElement
            await btn.click()
            await vi.waitFor(() => {
                expect(container.querySelector('[data-editor-table-picker]')).not.toBeNull()
            })
        })

        it('clicking a dimension cell button inserts a table (UI flow)', async () => {
            const { container } = render(Editor, { tables: true, toolbar: ['table'] })
            await vi.waitFor(() => {
                expect(container.querySelector('.ProseMirror')).not.toBeNull()
                const btn = container.querySelector(
                    'button[data-action="table"]'
                ) as HTMLButtonElement | null
                expect(btn).not.toBeNull()
                expect(btn!.disabled).toBe(false)
            })
            const tableBtn = container.querySelector(
                'button[data-action="table"]'
            ) as HTMLButtonElement
            await tableBtn.click()
            await vi.waitFor(() => {
                expect(container.querySelector('[data-editor-table-picker]')).not.toBeNull()
            })
            const cell = container.querySelector(
                '[data-editor-table-picker] button[aria-label="Insert 2×2 table"]'
            ) as HTMLButtonElement
            expect(cell).not.toBeNull()
            cell.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
            await vi.waitFor(
                () => {
                    expect(container.querySelector('table')).not.toBeNull()
                },
                { timeout: 1500 }
            )
        })

        it('insertTable command actually inserts a table when tables={true}', async () => {
            let api: EditorApi | undefined
            const props = {
                tables: true,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            }
            const { container } = render(Editor, props)
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const result = api!
                .editor!.chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run()
            expect(result).toBe(true)
            await vi.waitFor(() => {
                expect(container.querySelector('table')).not.toBeNull()
            })
        })
    })

    // ==================== PHASE 2: MARKDOWN ====================

    describe('markdown output (Phase 2)', () => {
        it('serializes content as markdown when output="markdown"', async () => {
            let api: EditorApi | undefined
            const props = {
                value: '# Hello',
                output: 'markdown' as const,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            }
            render(Editor, props)
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const md = api!.getValue() as string
            expect(md).toContain('# Hello')
        })
    })

    // ==================== PHASE 2: FORM INTEGRATION ====================

    describe('form integration (Phase 2)', () => {
        it('accepts custom id and forwards to ProseMirror', async () => {
            const { container } = render(Editor, { id: 'my-editor' })
            await vi.waitFor(() => {
                const pm = getProseMirror(container)
                expect(pm?.id).toBe('my-editor')
            })
        })

        it('exposes data attributes for form state hooks', async () => {
            const { container } = render(Editor, { disabled: true })
            await vi.waitFor(() => {
                expect(getRoot(container).getAttribute('data-disabled')).toBe('true')
            })
        })
    })

    // ==================== PHASE 3: SLASH COMMANDS ====================

    describe('slash commands (Phase 3)', () => {
        it('adds slash extension when slash={true}', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                slash: true,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const hasExt = api!.editor!.extensionManager.extensions.some(
                (e) => e.name === 'slashCommands'
            )
            expect(hasExt).toBe(true)
        })

        it('omits slash extension when slash={false}', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const hasExt = api!.editor!.extensionManager.extensions.some(
                (e) => e.name === 'slashCommands'
            )
            expect(hasExt).toBe(false)
        })

        it('accepts custom slashCommands array (no slash flag needed)', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                slashCommands: [
                    {
                        id: 'custom',
                        label: 'Custom',
                        run: () => {}
                    }
                ],
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const hasExt = api!.editor!.extensionManager.extensions.some(
                (e) => e.name === 'slashCommands'
            )
            expect(hasExt).toBe(true)
        })
    })

    // ==================== PHASE 3: YOUTUBE ====================

    describe('youtube embed (Phase 3)', () => {
        it('youtube toolbar action renders when configured', async () => {
            const { container } = render(Editor, { youtube: true, toolbar: ['youtube'] })
            await vi.waitFor(() => {
                expect(container.querySelector('button[data-action="youtube"]')).not.toBeNull()
            })
        })

        it('adds youtube extension when youtube={true}', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                youtube: true,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const hasExt = api!.editor!.extensionManager.extensions.some(
                (e) => e.name === 'youtube'
            )
            expect(hasExt).toBe(true)
        })
    })

    // ==================== PHASE 3: DRAG HANDLE ====================

    describe('drag handle (Phase 3)', () => {
        it('adds dragHandle extension when dragHandle={true}', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                dragHandle: true,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const hasExt = api!.editor!.extensionManager.extensions.some(
                (e) => e.name === 'dragHandle'
            )
            expect(hasExt).toBe(true)
        })

        it('omits dragHandle extension by default', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())
            const hasExt = api!.editor!.extensionManager.extensions.some(
                (e) => e.name === 'dragHandle'
            )
            expect(hasExt).toBe(false)
        })
    })

    // ==================== UI OVERRIDES ====================

    describe('ui overrides', () => {
        it('applies root class prop', () => {
            const { container } = render(Editor, { class: 'custom-root-cls' })
            expect(getRoot(container).className).toContain('custom-root-cls')
        })

        it('applies ui slot overrides', async () => {
            const { container } = render(Editor, {
                ui: { content: 'custom-content-cls' }
            })
            await vi.waitFor(() => {
                expect(getContent(container)?.className).toContain('custom-content-cls')
            })
        })
    })

    // ==================== LAZY EXTENSION LOADING ====================

    describe('lazy extension loading', () => {
        it('mounts synchronously when no lazy feature (markdown/tables) is enabled', () => {
            const { container } = render(Editor, { toolbar: ['bold'] })
            expect(container.querySelector('.ProseMirror')).not.toBeNull()
        })

        it('mounts asynchronously when tables are enabled (lazy chunk)', async () => {
            const { container } = render(Editor, { tables: true })
            expect(container.querySelector('.ProseMirror')).toBeNull()
            await vi.waitFor(() => {
                expect(container.querySelector('.ProseMirror')).not.toBeNull()
            })
        })

        it('mounts asynchronously for markdown output (lazy chunk)', async () => {
            const { container } = render(Editor, { output: 'markdown' })
            expect(container.querySelector('.ProseMirror')).toBeNull()
            await vi.waitFor(() => {
                expect(container.querySelector('.ProseMirror')).not.toBeNull()
            })
        })
    })

    // ==================== POPUP ACCESSIBILITY ====================

    describe('link prompt', () => {
        const openLinkPrompt = async (container: Element) => {
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            const link = container.querySelector(
                '[role="toolbar"] button[data-action="link"]'
            ) as HTMLButtonElement | null
            expect(link).not.toBeNull()
            link!.click()

            await vi.waitFor(() => {
                expect(document.querySelector('[role="dialog"]')).not.toBeNull()
            })
        }

        const promptInput = () =>
            document.querySelector('[role="dialog"] input') as HTMLInputElement | null
        const promptError = () =>
            document.querySelector('[role="dialog"] [id$="-error"]') as HTMLElement | null

        it('does not validate the url before the user has touched it', async () => {
            const { container } = render(Editor, {})
            await openLinkPrompt(container)

            // the dialog focuses the input itself; a rival programmatic focus used
            // to blur it again, which validated an untouched field
            await vi.waitFor(() => expect(document.activeElement).toBe(promptInput()))
            await new Promise((resolve) => setTimeout(resolve, 150))

            expect(promptError()).toBeNull()
        })

        it('asks for a url and an optional display text', async () => {
            const { container } = render(Editor, {})
            await openLinkPrompt(container)

            const labels = Array.from(document.querySelectorAll('[role="dialog"] label')).map(
                (el) => el.textContent?.trim()
            )

            expect(labels).toEqual(['Link URL', 'Display text'])
            expect(document.querySelectorAll('[role="dialog"] input')).toHaveLength(2)
        })

        it('prefills the display text from the selection', async () => {
            let api = $state<EditorApi>()
            const { container } = render(Editor, {
                value: '<p>read the docs</p>',
                get api() {
                    return api
                },
                set api(next: EditorApi | undefined) {
                    api = next
                }
            })
            await vi.waitFor(() => expect(api?.editor).toBeTruthy())
            api!.editor!.commands.selectAll()

            await openLinkPrompt(container)

            const text = document.querySelectorAll('[role="dialog"] input')[1] as HTMLInputElement
            expect(text.value).toBe('read the docs')
        })

        it('inserts the link with the display text the user typed', async () => {
            let api = $state<EditorApi>()
            const { container } = render(Editor, {
                value: '<p>replace me</p>',
                get api() {
                    return api
                },
                set api(next: EditorApi | undefined) {
                    api = next
                }
            })
            await vi.waitFor(() => expect(api?.editor).toBeTruthy())
            api!.editor!.commands.selectAll()

            await openLinkPrompt(container)

            const [url, text] = Array.from(
                document.querySelectorAll('[role="dialog"] input')
            ) as HTMLInputElement[]
            url.value = 'https://example.com'
            url.dispatchEvent(new Event('input', { bubbles: true }))
            text.value = 'the docs'
            text.dispatchEvent(new Event('input', { bubbles: true }))

            const confirm = Array.from(document.querySelectorAll('[role="dialog"] button')).find(
                (button) => button.textContent?.trim() === 'Insert'
            ) as HTMLButtonElement
            confirm.click()

            await vi.waitFor(() => {
                const anchor = getProseMirror(container)?.querySelector('a')
                expect(anchor?.getAttribute('href')).toBe('https://example.com')
                expect(anchor?.textContent).toBe('the docs')
            })
        })

        it('falls back to the url as the label when nothing is selected', async () => {
            const { container } = render(Editor, {})
            await openLinkPrompt(container)

            const url = document.querySelector('[role="dialog"] input') as HTMLInputElement
            url.value = 'https://example.com'
            url.dispatchEvent(new Event('input', { bubbles: true }))

            const confirm = Array.from(document.querySelectorAll('[role="dialog"] button')).find(
                (button) => button.textContent?.trim() === 'Insert'
            ) as HTMLButtonElement
            confirm.click()

            await vi.waitFor(() => {
                const anchor = getProseMirror(container)?.querySelector('a')
                expect(anchor?.textContent).toBe('https://example.com')
            })
        })

        it('keeps a single url field for the youtube prompt', async () => {
            const { container } = render(Editor, { youtube: true, toolbar: ['youtube'] })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            const button = container.querySelector(
                '[role="toolbar"] button[data-action="youtube"]'
            ) as HTMLButtonElement
            button.click()

            await vi.waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
            const labels = Array.from(document.querySelectorAll('[role="dialog"] label')).map(
                (el) => el.textContent?.trim()
            )

            expect(labels).toEqual(['Video URL'])
        })

        it('still validates once the user leaves the field empty', async () => {
            const { container } = render(Editor, {})
            await openLinkPrompt(container)

            const input = promptInput()!
            input.focus()
            input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))

            await vi.waitFor(() => expect(promptError()?.textContent).toContain('URL is required'))
        })
    })

    describe('pasted and dropped images', () => {
        const pngFile = () =>
            new File([new Uint8Array([137, 80, 78, 71])], 'shot.png', { type: 'image/png' })

        const transferWith = (...files: File[]) => {
            const data = new DataTransfer()
            files.forEach((file) => data.items.add(file))

            return data
        }

        it('uploads an image pasted into the editor', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/a.png')
            const { container } = render(Editor, { image: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            getProseMirror(container)!.dispatchEvent(
                new ClipboardEvent('paste', {
                    bubbles: true,
                    cancelable: true,
                    clipboardData: transferWith(pngFile())
                })
            )

            await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1))
            expect(onImageUpload.mock.calls[0][0].name).toBe('shot.png')
            await vi.waitFor(() => {
                expect(getProseMirror(container)?.querySelector('img')?.getAttribute('src')).toBe(
                    'https://cdn.test/a.png'
                )
            })
        })

        it('uploads an image dropped onto the editor', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/b.png')
            const { container } = render(Editor, { image: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            const view = getProseMirror(container)!
            const box = view.getBoundingClientRect()
            view.dispatchEvent(
                new DragEvent('drop', {
                    bubbles: true,
                    cancelable: true,
                    clientX: box.left + 4,
                    clientY: box.top + 4,
                    dataTransfer: transferWith(pngFile())
                })
            )

            await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1))
            await vi.waitFor(() => {
                expect(getProseMirror(container)?.querySelector('img')).not.toBeNull()
            })
        })

        it('uploads every image in one paste', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/c.png')
            const { container } = render(Editor, { image: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            getProseMirror(container)!.dispatchEvent(
                new ClipboardEvent('paste', {
                    bubbles: true,
                    cancelable: true,
                    clipboardData: transferWith(pngFile(), pngFile())
                })
            )

            await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(2))
        })

        it('leaves a text paste to the editor', async () => {
            const onImageUpload = vi.fn()
            const { container } = render(Editor, { image: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            const data = new DataTransfer()
            data.setData('text/plain', 'just words')
            getProseMirror(container)!.dispatchEvent(
                new ClipboardEvent('paste', {
                    bubbles: true,
                    cancelable: true,
                    clipboardData: data
                })
            )

            await new Promise((resolve) => setTimeout(resolve, 100))
            expect(onImageUpload).not.toHaveBeenCalled()
        })

        it('does nothing without an upload handler', async () => {
            const { container } = render(Editor, { image: true })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            const event = new ClipboardEvent('paste', {
                bubbles: true,
                cancelable: true,
                clipboardData: transferWith(pngFile())
            })
            getProseMirror(container)!.dispatchEvent(event)

            await new Promise((resolve) => setTimeout(resolve, 100))
            expect(getProseMirror(container)?.querySelector('img')).toBeNull()
        })

        it('reports an upload failure through onImageUploadError', async () => {
            const onImageUploadError = vi.fn()
            const onImageUpload = vi.fn().mockRejectedValue(new Error('nope'))
            const { container } = render(Editor, { image: true, onImageUpload, onImageUploadError })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            getProseMirror(container)!.dispatchEvent(
                new ClipboardEvent('paste', {
                    bubbles: true,
                    cancelable: true,
                    clipboardData: transferWith(pngFile())
                })
            )

            await vi.waitFor(() => expect(onImageUploadError).toHaveBeenCalledTimes(1))
        })
    })

    describe('crop before upload', () => {
        // a real bitmap: the cropper has to decode it before it can crop
        const pngFile = async () => {
            const canvas = document.createElement('canvas')
            canvas.width = 48
            canvas.height = 32
            const context = canvas.getContext('2d')!
            context.fillStyle = '#3b82f6'
            context.fillRect(0, 0, 48, 32)
            const blob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob(resolve, 'image/png')
            )

            return new File([blob!], 'shot.png', { type: 'image/png' })
        }

        const pasteFile = (container: Element, file: File) => {
            const data = new DataTransfer()
            data.items.add(file)
            getProseMirror(container)!.dispatchEvent(
                new ClipboardEvent('paste', {
                    bubbles: true,
                    cancelable: true,
                    clipboardData: data
                })
            )
        }

        const cropDialog = () =>
            document.querySelector(
                '[role="dialog"] [aria-label="Image cropper"]'
            ) as HTMLElement | null

        const cropperReady = () =>
            document.querySelector('[role="dialog"] [data-handle="se"]') as HTMLElement | null

        const dialogButton = (label: string) =>
            Array.from(document.querySelectorAll('[role="dialog"] button')).find(
                (button) => button.textContent?.trim() === label
            ) as HTMLButtonElement | undefined

        it('does not open a crop dialog unless asked', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/a.png')
            const { container } = render(Editor, { image: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            pasteFile(container, await pngFile())

            await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1))
            expect(cropDialog()).toBeNull()
        })

        it('offers the cropper before uploading a pasted image', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/a.png')
            const { container } = render(Editor, { image: true, imageCrop: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            pasteFile(container, await pngFile())

            await vi.waitFor(() => expect(cropDialog()).not.toBeNull())
            expect(onImageUpload).not.toHaveBeenCalled()
        })

        it('uploads the cropped file once the user confirms', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/a.png')
            const { container } = render(Editor, { image: true, imageCrop: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            pasteFile(container, await pngFile())
            await vi.waitFor(() => expect(cropDialog()).not.toBeNull())
            // the resize handles only render once the image is decoded, so this
            // is the point where there is something to crop
            await vi.waitFor(() => expect(cropperReady()).not.toBeNull())
            await vi.waitFor(() => expect(dialogButton('Insert')).toBeDefined())
            dialogButton('Insert')!.click()

            await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1))
            const uploaded = onImageUpload.mock.calls[0][0] as File
            expect(uploaded).toBeInstanceOf(File)
            expect(uploaded.type).toBe('image/png')
        })

        it('keeps the whole image when the user confirms without dragging', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/a.png')
            const { container } = render(Editor, { image: true, imageCrop: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            pasteFile(container, await pngFile())
            await vi.waitFor(() => expect(cropDialog()).not.toBeNull())
            await vi.waitFor(() => expect(cropperReady()).not.toBeNull())
            await vi.waitFor(() => expect(dialogButton('Insert')).toBeDefined())
            dialogButton('Insert')!.click()

            await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1))
            const uploaded = onImageUpload.mock.calls[0][0] as File
            const bitmap = await createImageBitmap(uploaded)

            expect(bitmap.width).toBe(48)
            expect(bitmap.height).toBe(32)
        })

        it('uploads nothing when the user cancels the crop', async () => {
            const onImageUpload = vi.fn()
            const { container } = render(Editor, { image: true, imageCrop: true, onImageUpload })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            pasteFile(container, await pngFile())
            await vi.waitFor(() => expect(dialogButton('Cancel')).toBeDefined())
            dialogButton('Cancel')!.click()

            await new Promise((resolve) => setTimeout(resolve, 150))
            expect(onImageUpload).not.toHaveBeenCalled()
            expect(getProseMirror(container)?.querySelector('img')).toBeNull()
        })

        it('takes the dialog wording from the options', async () => {
            const onImageUpload = vi.fn().mockResolvedValue('https://cdn.test/a.png')
            const { container } = render(Editor, {
                image: true,
                imageCrop: { title: 'Trim the shot', confirmLabel: 'Use it', aspect: 1 },
                onImageUpload
            })
            await vi.waitFor(() => expect(getProseMirror(container)).not.toBeNull())

            pasteFile(container, await pngFile())

            await vi.waitFor(() => expect(cropDialog()).not.toBeNull())
            expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
                'Trim the shot'
            )
            expect(dialogButton('Use it')).toBeDefined()
        })
    })

    describe('popup accessibility', () => {
        it('slash popup exposes role=option, aria-selected, and editor aria-activedescendant', async () => {
            let api: EditorApi | undefined
            const { container } = render(Editor, {
                slash: true,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())

            api!.editor!.chain().focus().insertContent('/').run()

            const popup = await vi.waitFor(() => {
                const el = document.querySelector('[data-editor-slash-popup]')
                expect(el).not.toBeNull()
                return el as HTMLElement
            })

            await vi.waitFor(() =>
                expect(popup.querySelectorAll('[role="option"]').length).toBeGreaterThan(0)
            )

            const selected = popup.querySelectorAll('[role="option"][aria-selected="true"]')
            expect(selected.length).toBe(1)

            expect(popup.getAttribute('aria-label')).toBe('Slash commands')
            expect(popup.id).not.toBe('')

            const pm = getProseMirror(container)!
            expect(pm.getAttribute('aria-controls')).toBe(popup.id)
            expect(pm.getAttribute('aria-expanded')).toBe('true')

            const activeId = pm.getAttribute('aria-activedescendant')
            expect(activeId).toBeTruthy()
            expect(popup.querySelector(`#${activeId}`)).not.toBeNull()
            expect(popup.querySelector(`#${activeId}`)?.getAttribute('aria-selected')).toBe('true')
        })

        it('hides the slash popup instead of showing "No matches" while commands load', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                slash: true,
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())

            api!.editor!.chain().focus().insertContent('/').run()

            const popup = document.querySelector<HTMLElement>('[data-editor-slash-popup]')
            if (popup && popup.querySelectorAll('[role="option"]').length === 0) {
                expect(popup.hidden).toBe(true)
            }
            await vi.waitFor(() => {
                const shown = document.querySelector<HTMLElement>('[data-editor-slash-popup]')!
                expect(shown.hidden).toBe(false)
                expect(shown.querySelectorAll('[role="option"]').length).toBeGreaterThan(0)
            })
        })

        it('hides the mention popup instead of showing "No matches" while mentions load', async () => {
            let api: EditorApi | undefined
            let resolveMentions: (items: { id: string; label: string }[]) => void = () => {}
            render(Editor, {
                onMention: () =>
                    new Promise((resolve) => {
                        resolveMentions = resolve
                    }),
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())

            api!.editor!.chain().focus().insertContent('@').run()

            const popup = await vi.waitFor(() => {
                const el = document.querySelector<HTMLElement>('[data-editor-mention-popup]')
                expect(el).not.toBeNull()
                return el!
            })
            await new Promise((resolve) => setTimeout(resolve, 50))
            expect(popup.hidden).toBe(true)
            expect(popup.textContent).not.toContain('No matches')

            resolveMentions([{ id: 'alice', label: 'Alice' }])
            await vi.waitFor(() => {
                expect(popup.hidden).toBe(false)
                expect(popup.textContent).toContain('Alice')
            })
        })

        it('shows "No matches" once mentions load empty', async () => {
            let api: EditorApi | undefined
            render(Editor, {
                onMention: async () => [],
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())

            api!.editor!.chain().focus().insertContent('@').run()

            await vi.waitFor(() => {
                const popup = document.querySelector<HTMLElement>('[data-editor-mention-popup]')!
                expect(popup.hidden).toBe(false)
                expect(popup.textContent).toContain('No matches')
            })
        })

        it('mention popup exposes role=option, aria-selected, and editor aria-activedescendant', async () => {
            let api: EditorApi | undefined
            const { container } = render(Editor, {
                onMention: async () => [
                    { id: 'alice', label: 'Alice' },
                    { id: 'bob', label: 'Bob' }
                ],
                get api() {
                    return api
                },
                set api(v: EditorApi | undefined) {
                    api = v
                }
            })
            await vi.waitFor(() => expect(api?.editor).not.toBeNull())

            api!.editor!.chain().focus().insertContent('@').run()

            const popup = await vi.waitFor(() => {
                const el = document.querySelector('[data-editor-mention-popup]')
                expect(el).not.toBeNull()
                const list = (el as HTMLElement).querySelector('[role="listbox"]')
                expect(list?.querySelectorAll('[role="option"]').length).toBeGreaterThan(0)
                return el as HTMLElement
            })

            const listbox = popup.querySelector('[role="listbox"]') as HTMLElement
            expect(listbox.getAttribute('aria-label')).toBe('Mentions')
            expect(listbox.id).not.toBe('')

            const options = listbox.querySelectorAll('[role="option"]')
            expect(options.length).toBe(2)

            const selected = listbox.querySelectorAll('[role="option"][aria-selected="true"]')
            expect(selected.length).toBe(1)

            const pm = getProseMirror(container)!
            expect(pm.getAttribute('aria-controls')).toBe(listbox.id)
            expect(pm.getAttribute('aria-expanded')).toBe('true')

            const activeId = pm.getAttribute('aria-activedescendant')
            expect(activeId).toBeTruthy()
            expect(listbox.querySelector(`#${activeId}`)).not.toBeNull()
            expect(listbox.querySelector(`#${activeId}`)?.getAttribute('aria-selected')).toBe(
                'true'
            )
        })
    })
})

describe('unsafe image sources', () => {
    const unsafe = [
        'javascript:alert(1)',
        ' JaVaScRiPt:alert(1)',
        'vbscript:msgbox(1)',
        'data:text/html,<script>alert(1)</script>',
        'data:image/svg+xml,<svg onload=alert(1)>'
    ]
    const safe = [
        'https://example.com/a.png',
        '/uploads/a.png',
        'data:image/png;base64,iVBORw0KGgo='
    ]

    async function mountWith(props: Record<string, unknown> = {}) {
        let api: EditorApi | undefined
        const view = render(Editor, {
            image: true,
            ...props,
            get api() {
                return api
            },
            set api(v: EditorApi | undefined) {
                api = v
            }
        })
        await vi.waitFor(() => expect(api?.editor).toBeTruthy())
        return { container: view.container, api: api! }
    }

    const imageSources = (api: EditorApi) => {
        const sources: string[] = []
        api.editor!.state.doc.descendants((node) => {
            if (node.type.name === 'image') sources.push(String(node.attrs.src))
        })
        return sources
    }

    it.each(unsafe)('drops %s from the initial html value', async (src) => {
        const { api } = await mountWith({ value: `<img src="${src}"><p>after</p>` })
        expect(imageSources(api)).toEqual([])
        expect(api.getValue()).not.toContain('<img')
    })

    it.each(unsafe)('drops %s from setValue and insert', async (src) => {
        const { api } = await mountWith()
        api.setValue(`<p>a</p><img src="${src}">`)
        expect(imageSources(api)).toEqual([])
        api.insert(`<img src="${src}">`)
        expect(imageSources(api)).toEqual([])
        expect(api.getValue()).not.toContain('<img')
    })

    it.each(unsafe)('drops %s from pasted html', async (src) => {
        const { api, container } = await mountWith()
        api.focus('end')
        const data = new DataTransfer()
        data.setData('text/html', `<p>pasted</p><img src="${src}">`)
        container.querySelector('.ProseMirror')!.dispatchEvent(
            new ClipboardEvent('paste', {
                clipboardData: data,
                bubbles: true,
                cancelable: true
            })
        )
        await vi.waitFor(() => expect(api.getValue()).toContain('pasted'))
        expect(imageSources(api)).toEqual([])
    })

    it.each(unsafe)('drops %s from json content', async (src) => {
        const image = { type: 'image', attrs: { src } }
        const { api } = await mountWith({
            output: 'json',
            value: { type: 'doc', content: [image, { type: 'paragraph' }] }
        })
        expect(imageSources(api)).toEqual([])
        api.insert(image)
        expect(imageSources(api)).toEqual([])
        api.setValue({ type: 'doc', content: [image] })
        expect(imageSources(api)).toEqual([])
    })

    it('keeps http, relative and raster data sources on every route', async () => {
        const { api } = await mountWith({
            value: safe.map((src) => `<img src="${src}">`).join('') + '<p>end</p>'
        })
        expect(imageSources(api)).toEqual(safe)
        api.focus('end')
        api.insert({ type: 'image', attrs: { src: safe[0] } })
        expect(imageSources(api)).toHaveLength(safe.length + 1)
    })

    it('does not bring an unsafe image back on undo', async () => {
        const { api } = await mountWith({ value: '<p>a</p>' })
        api.insert({ type: 'image', attrs: { src: unsafe[0] } })
        api.editor!.commands.undo()
        expect(imageSources(api)).toEqual([])
    })
})

describe('withoutUnsafeImages', () => {
    it('drops unsafe images at any depth and keeps the rest', () => {
        const input = {
            type: 'doc',
            content: [
                { type: 'image', attrs: { src: 'javascript:alert(1)' } },
                { type: 'image', attrs: { src: 'https://example.com/a.png' } },
                {
                    type: 'blockquote',
                    content: [
                        { type: 'image', attrs: { src: 'data:image/svg+xml,<svg/>' } },
                        { type: 'paragraph', content: [{ type: 'text', text: 'kept' }] }
                    ]
                },
                { type: 'image' }
            ]
        }
        expect(withoutUnsafeImages(input)).toEqual({
            type: 'doc',
            content: [
                { type: 'image', attrs: { src: 'https://example.com/a.png' } },
                {
                    type: 'blockquote',
                    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'kept' }] }]
                }
            ]
        })
        expect(input.content).toHaveLength(4)
    })

    it('leaves strings and empty content alone', () => {
        expect(withoutUnsafeImages('<p>html</p>')).toBe('<p>html</p>')
        expect(withoutUnsafeImages(null)).toBeNull()
    })

    describe('bundled icons', () => {
        it('renders every toolbar icon synchronously', () => {
            const { container } = render(Editor, { toolbar: ['bold', 'italic', 'link', 'undo'] })
            const icons = [...container.querySelectorAll('[role="toolbar"] button svg')]

            expect(icons).toHaveLength(4)
            expect(icons.every((icon) => icon.childElementCount > 0)).toBe(true)
        })
    })
})
