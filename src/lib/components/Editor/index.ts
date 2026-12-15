/**
 * SV5UI Editor — rich-text WYSIWYG built on Tiptap v3 + ProseMirror.
 *
 * ## Installation
 *
 * Tiptap is declared as an optional peer dependency of sv5ui, so consumers
 * who don't use `<Editor>` pay zero install/bundle cost. When you do use it,
 * install Tiptap alongside sv5ui:
 *
 * ```bash
 * pnpm add sv5ui \
 *   @tiptap/core @tiptap/pm @tiptap/starter-kit \
 *   @tiptap/extension-bubble-menu \
 *   @tiptap/extension-character-count \
 *   @tiptap/extension-drag-handle \
 *   @tiptap/extension-image \
 *   @tiptap/extension-mention \
 *   @tiptap/extension-placeholder \
 *   @tiptap/extension-table \
 *   @tiptap/extension-table-cell \
 *   @tiptap/extension-table-header \
 *   @tiptap/extension-table-row \
 *   @tiptap/extension-text-align \
 *   @tiptap/extension-typography \
 *   @tiptap/extension-youtube \
 *   @tiptap/suggestion \
 *   tiptap-markdown \
 *   valibot
 * ```
 *
 * (`npm add` / `yarn add` work equally well.)
 *
 * All 19 packages must be installed even if you only enable a subset of
 * features — missing peers fail at runtime with module-resolution errors.
 * `valibot` validates the link, image and YouTube URL dialogs; without it the
 * build only warns, and the page fails with `Could not resolve "valibot"`.
 * Most extensions are imported eagerly, but the heaviest optional ones load
 * on demand: `tiptap-markdown` (only with `output="markdown"`) and the table
 * packages (only with `tables`) are pulled in via dynamic `import()`, so your
 * bundler code-splits them out of the base editor chunk when unused.
 *
 * ## Usage
 *
 * ```svelte
 * <script lang="ts">
 *   import { Editor, type EditorApi } from 'sv5ui/editor'
 *   let value = $state('<p>Hello</p>')
 *   let api = $state<EditorApi>()
 * </script>
 *
 * <Editor bind:value bind:api placeholder="Write something…" />
 * ```
 *
 * See {@link EditorProps} for every option.
 */

export { default as Editor } from './Editor.svelte'
export { buildDefaultSlashCommands } from './editor.slash.svelte.js'
export type {
    EditorProps,
    EditorApi,
    EditorJSON,
    EditorReactiveState,
    EditorImageCropOptions,
    MentionItem,
    SlashCommand,
    ToolbarAction
} from './editor.types.js'
