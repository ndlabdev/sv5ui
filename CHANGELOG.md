# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Package** — SvelteKit 3 is supported next to SvelteKit 2. The peer range only allowed SvelteKit 2, so `npm install sv5ui` stopped with `ERESOLVE` in an app created with the current `sv create`.

### Removed

- **Editor** — `sv5ui/editor` is gone. Install [`@sv5ui/editor`](https://github.com/ndlabdev/sv5ui-editor), import `Editor` from it, and add `@import '@sv5ui/editor/theme.css'` after the sv5ui theme. Remove the `@tiptap/*` packages and `tiptap-markdown` that `sv5ui/editor` asked for, and import Tiptap from `@sv5ui/editor/tiptap` in extensions of your own, so the app keeps one copy of it. Tables, the drag handle and Markdown output need `npx @sv5ui/editor add tables drag-handle markdown`. `defineConfig({ editor })` works as before. sv5ui now has 8 peer dependencies instead of 26. ([#240](https://github.com/ndlabdev/sv5ui/issues/240))
- **Package** — `mode-watcher` is no longer installed with sv5ui, which stopped using it in 2.9.0. An app that imports it without listing it in its own `package.json` fails to build. Import `ThemeMode`, `toggleMode`, `setMode` and `mode` from `sv5ui` instead, or add `mode-watcher` to the app. The stored light or dark choice of your users is kept. ([#234](https://github.com/ndlabdev/sv5ui/issues/234))
- **Modal** — the deprecated `fullscreen` prop is gone. Use `size="full"`, which looks the same. A leftover `fullscreen` is a type error, and without type checking it is ignored, so the modal opens at its normal size.

### Fixed

- **Link** — a prerendered page with a `Link` no longer fails with `Cannot access url.searchParams on a page with prerendering enabled`. Button, Breadcrumb, Header, Footer, NavigationMenu and User render links through it, so they failed too. While a page is prerendered, `exactQuery` compares with an empty query.

## [2.13.0] - 2026-12-31

### Added

- **Icon** — `registerIcons` takes icon data keyed by name, such as `{ 'acme:logo': { body: '...' } }`. Registered icons render during SSR and on first paint, with no request to the Iconify API. Call it at module level of the root `+layout.svelte`, so the server and the browser have the same icons.

### Deprecated

- **Editor** — `sv5ui/editor` is removed in 3.0.0, where the Editor continues as its own package, `@sv5ui/editor`. Nothing changes in 2.x: `sv5ui/editor` keeps working and takes critical fixes only. `@sv5ui/editor` is a release candidate today, and its 1.0.0 ships alongside sv5ui 3.0.0. ([#240](https://github.com/ndlabdev/sv5ui/issues/240))

### Fixed

- **Icon** — every icon that sv5ui components use by default now renders during SSR, not only the ones in the `icons` config. DatePicker, DateRangePicker, TimeField, Checkbox, InputNumber, InputPassword, Lightbox and ImageCropper no longer load icons such as `lucide:calendar` from the Iconify API after hydration, so they no longer pop in, and they work offline. Adds ~0.8KB gzip. ([#278](https://github.com/ndlabdev/sv5ui/issues/278))
- **Editor** — toolbar, slash menu and dialog icons are bundled the same way. They ship only with `sv5ui/editor`. ([#278](https://github.com/ndlabdev/sv5ui/issues/278))

## [2.12.1] - 2026-12-20

### Fixed

- **Editor** — images whose `src` is not `http(s)`, relative or a raster `data:image/*` URI are dropped wherever content enters the editor: the initial `value`, `api.setValue`, `api.insert`, paste, drop, and HTML or JSON alike. Before, only uploads were checked, so `<img src="javascript:...">` or an SVG data URI loaded through `value` or a paste stayed in the output. ([#270](https://github.com/ndlabdev/sv5ui/issues/270))
- **Tooltip** — a tooltip around a button or link no longer adds a tab stop of its own. Its wrapper was focusable too, so each control took two presses of Tab, and the tooltip closed as soon as focus reached the control. The wrapper now stays out of the tab order, the tooltip opens when the control inside gets keyboard focus (`ignoreNonKeyboardFocus` included), and the control is described by it through `aria-describedby`, added to any value it already has. A tooltip around non-focusable content, such as an icon or text, stays reachable as before. This fixes the controls of **Lightbox** and **ImageCropper**, collapsed **NavigationMenu** links and the toolbar of `sv5ui/editor`. ([#269](https://github.com/ndlabdev/sv5ui/issues/269))
- **Popover** — around a button or link, `aria-haspopup` and `aria-expanded` are on that control instead of the wrapper, so screen readers announce that it opens a popover and whether it is open. Opening with Enter, Space or a click, and closing with Escape, work as before. ([#271](https://github.com/ndlabdev/sv5ui/issues/271))
- **Tooltip** — screen readers read the tooltip text again with every supported `bits-ui` version. From `bits-ui` 2.15.5 to 2.19.1 the tooltip content had no `id`, so the trigger got an empty `aria-describedby` and was not described at all. The `bits-ui` dependency now starts at `^2.19.2`, where the `id` is back, so an app whose lockfile still holds one of those versions moves past them when it updates sv5ui. ([#275](https://github.com/ndlabdev/sv5ui/issues/275))

## [2.12.0] - 2026-12-15

### Added

- `getComponentConfig` is exported, so packages that build on sv5ui read what `defineConfig()` sets under their own name. Its cache now also keys on the defaults object, so two packages that share a name each get their own defaults. ([#240](https://github.com/ndlabdev/sv5ui/issues/240))

### Fixed

- **Editor** — the slash and mention popups no longer flash "No matches" while their items load. Recent Tiptap 3 releases open the popup before the items arrive; the popup now stays hidden until they do. ([#240](https://github.com/ndlabdev/sv5ui/issues/240))
- **Editor** — the installation docs and the README list `valibot`, which the link, image and YouTube dialogs import. Without it the build only warns, and the page fails with `Could not resolve "valibot"`. ([#240](https://github.com/ndlabdev/sv5ui/issues/240))

## [2.11.0] - 2026-11-16

### Added

- **Chart** — line, area, bar and donut charts built on TanStack Charts, imported from `sv5ui/chart`. `@tanstack/charts` is an optional peer dependency, and the main `sv5ui` entry works without it. Charts render on the server, can be explored with the keyboard, and accept a `definition` for custom charts. ([#260](https://github.com/ndlabdev/sv5ui/issues/260))
- `--color-chart-1` to `--color-chart-6` theme tokens for light and dark mode. ([#260](https://github.com/ndlabdev/sv5ui/issues/260))

### Changed

- **Select** — the trigger button no longer carries `name`, so target it with `id` or `data-select-trigger`. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))
- **SelectMenu** — the form inputs now sit inside the root element instead of next to it. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))

### Fixed

- **Select** — `name` submits the selection with the form, one entry per value with `multiple`. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))
- **Select**, **SelectMenu** — `required` blocks native submission while nothing is selected, and `form.reset()` clears the selection. Add `novalidate` to a `Form` to get schema messages for an empty `required` control. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))
- **Select**, **SelectMenu** — only values found in `items` are submitted, and the browser no longer restores an old selection on back navigation. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))
- **Select**, **SelectMenu** — an item with `value: ''` can be shown and selected. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))
- **SelectMenu** — the last item in a FieldGroup keeps its rounded corners when `name` is set. ([#255](https://github.com/ndlabdev/sv5ui/issues/255))
- **Modal** — rings and text no longer blur at a device pixel ratio of 1. ([#256](https://github.com/ndlabdev/sv5ui/issues/256))

## [2.10.0] - 2026-10-28

### Added

- **FormField** — `ariaId` prop sets the base of the published ids, for two fields that share a `name` on one page. A console warning names a published id that already exists on the page and says whether the field wraps more than one control or shares its ids with another field. It shows once per id while the field that warned stays mounted. `setControlId(id, labelable)` on the field context takes an optional second argument for custom controls that a `<label for>` cannot target. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))

### Changed

- The `svelte` peer dependency is now `^5.33.0`, up from `^5.0.0`. `bits-ui` already required 5.33, so existing installs are not affected. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))
- `@sveltejs/kit` `^2.12.0` is now a peer dependency. Header, Link, NavigationMenu, Sidebar and `useTour` import `$app/state`, which first ships in 2.12, so sv5ui already required it. ([#252](https://github.com/ndlabdev/sv5ui/issues/252))
- **CheckboxGroup**, **RadioGroup** — item ids no longer follow `<id>-<value>`, and the RadioGroup legend id no longer follows `<id>-legend`, so they stay unique across groups and match between server and client. Select an item through its group, for example `#plan [role="checkbox"]` instead of `#plan-basic`. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))

### Fixed

- **FormField** — the label no longer sets `for` on controls it cannot target (SelectMenu, Rating, RadioGroup, Slider, ColorPicker, CheckboxGroup), and whitespace in `name` no longer breaks `aria-describedby`. With server rendering the label keeps `for` until the page hydrates. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))
- **CheckboxGroup**, **RadioGroup** — two groups that share an `id` or a field `name` no longer select each other's items. CheckboxGroup's `fieldset` carries the field id, and RadioGroup, Slider and ColorPicker report a user `id` to FormField. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))
- **Checkbox**, **CheckboxGroup**, **RadioGroup** — `variant="card"` items get an accessible name from their label, and item descriptions are announced in both variants. A card Checkbox inside a FormField is named by both labels, like the list variant, and a user `aria-label` or `aria-labelledby` is kept. ([#252](https://github.com/ndlabdev/sv5ui/issues/252))
- **Textarea** — with `loading`, the spinner spins next to a leading slot or icon instead of the leading icon. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))
- **ThemeModeButton**, **ThemeMode** — the button applies the stored mode on mount without `ThemeMode`, and `setMode` with an unchanged mode no longer dispatches a `storage` event. ([#244](https://github.com/ndlabdev/sv5ui/issues/244))
- **Modal**, **Slideover**, **Lightbox**, **Select**, **Accordion**, **Collapsible**, **ScrollArea**, **NavigationMenu** — closing animations no longer flash back for one frame with Svelte's `experimental.async`, and NavigationMenu with `unmountOnHide: false` no longer shows the previous panel behind the new one. ([#245](https://github.com/ndlabdev/sv5ui/issues/245))
- **Popover**, **DropdownMenu**, **ContextMenu**, **Tooltip**, **DatePicker**, **DateRangePicker** — open and close animations now play, zooming and fading like Select. They used classes from an animation plugin that sv5ui does not ship. Apps that installed such a plugin themselves lose the small slide toward the trigger. ([#245](https://github.com/ndlabdev/sv5ui/issues/245))
- **Tour** — the panel now animates in. ([#245](https://github.com/ndlabdev/sv5ui/issues/245))
- **Modal** — `transition: 'slide'` animates on close and fades both ways. ([#245](https://github.com/ndlabdev/sv5ui/issues/245))
- **Lightbox** — double-clicking the arrows no longer zooms the next image, and a zoomed image can no longer be panned past its own edges. ([#246](https://github.com/ndlabdev/sv5ui/issues/246))
- **Lightbox** — the caption text can be clicked, selected and copied, and links in `captionSlot` work, instead of closing the viewer. `ui.track` now applies. ([#246](https://github.com/ndlabdev/sv5ui/issues/246))

## [2.9.0] - 2026-10-13

### Added

- **ThemeMode** — `createInitialModeExpression` for apps that inject the dark mode script themselves with `disableHeadScriptInjection`, plus the `ColorMode`, `ResolvedColorMode`, `ThemeColors` and `InitialModeConfig` types. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))

### Changed

- **ThemeMode** — dark mode is handled by sv5ui itself instead of wrapping `mode-watcher`. Props, exports and the `localStorage` keys (`mode-watcher-mode`, `mode-watcher-theme`) are unchanged, so stored preferences carry over. `mode-watcher` stays in `dependencies` until the next major so apps that import it directly keep building, but importing from `sv5ui` is the supported path. An app that still mounts its own `<ModeWatcher />` stays in sync with sv5ui and gets a one time console warning. Each mode change is also dispatched as a `storage` event on `window` in the same tab, so a `storage` listener that does not filter by key will see it. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **FormField** — `descriptionSlot`, `helpSlot` and `errorSlot` content is wrapped in a `<div class="contents">` carrying the matching id. Layout is unchanged, but a child combinator selector such as `.my-field > .my-error` no longer matches the slot content. ([#236](https://github.com/ndlabdev/sv5ui/issues/236))
- **Checkbox**, **CheckboxGroup**, **RadioGroup**, **Switch**, **Slider** — `aria-*` props now land on the control instead of the wrapper (`aria-hidden`, `class`, `style` and `data-*` stay on the wrapper). Selectors such as `[aria-label="…"] [role="slider"]` become `[role="slider"][aria-label="…"]`. ([#236](https://github.com/ndlabdev/sv5ui/issues/236))

### Fixed

- **ThemeMode** — the script injected by `ThemeMode` quotes the `nonce` and drops one outside the CSP nonce character set, and config values are escaped, so neither can break out of the script tag. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **ThemeMode** — an invalid stored mode no longer applies dark before mount on a light system. Like the other script fixes, this applies to `<ThemeMode />`; an app that still mounts `<ModeWatcher />` keeps that package's script. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **ThemeMode** — with `themeColors`, the `theme-color` meta on first paint follows the resolved mode instead of the stored one, so `system` on a light system gets the light color. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **ThemeMode** — importing `sv5ui` no longer throws when `localStorage` is unavailable, such as in a sandboxed iframe or with storage blocked. The mode is kept in memory instead. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **ThemeModeButton** — `loading` shows the spinner again instead of the mode icon. It was hidden since 2.8.0, when the button started rendering both mode icons through a slot that took precedence over the spinner.
- **ThemeModeButton** — an `onclick` handler no longer replaces the toggle. It runs first, and calling `preventDefault()` in it cancels the toggle. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **ThemeModeButton** — toggles the `dark` class even when `ThemeMode` is not mounted. The class applied on page load still comes from `ThemeMode`. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **Input**, **InputNumber**, **InputTags**, **Textarea**, **Select**, **SelectMenu**, **Rating**, **Checkbox**, **Switch**, **Slider**, **RadioGroup**, **CheckboxGroup**, **ColorPicker** — a user `aria-describedby` or `aria-invalid` is no longer overwritten, and inside a `FormField` it merges with the field ids. User event handlers no longer get replaced. ([#236](https://github.com/ndlabdev/sv5ui/issues/236))
- **FormField** — the label names each of the controls above, slot content and the description stay announced next to an error, `required` sets `aria-required` on Input, InputNumber, InputTags and Textarea, and a user `id` keeps the label and `Form` errors linked. Calendar, DatePicker, DateRangePicker, TimeField, PinInput, FileUpload, Editor and ImageCropper still use the previous wiring. ([#236](https://github.com/ndlabdev/sv5ui/issues/236))
- **Textarea**, **InputTags** — `leadingSlot` and `trailingSlot` reserve room so they no longer cover the text, and a control inside them can be clicked, matching `Input`. ([#237](https://github.com/ndlabdev/sv5ui/issues/237))
- **Textarea**, **Select**, **SelectMenu**, **Button** — `loading` shows the spinner instead of a slot on the same side. ([#237](https://github.com/ndlabdev/sv5ui/issues/237))
- **Breadcrumb** — two items with the same `label` render side by side instead of crashing the page with a duplicate key error. ([#241](https://github.com/ndlabdev/sv5ui/issues/241))

## [2.8.0] - 2026-09-27

### Added

- **InputPassword** — password field built on `Input`. A visibility toggle whose accessible name follows the next action, `purpose` mapping to the right `autocomplete` value for sign in, sign up and password change, a caps lock warning, and a guarantee that pasting is never blocked. An optional strength meter renders a score you supply: the library never judges a password itself, since scoring without a dictionary is misleading and a rule set that suits one policy penalises another. The screen reader announcement is debounced and fires on level changes rather than on every keystroke. ([#228](https://github.com/ndlabdev/sv5ui/issues/228))
- **ThemeMode** — dark mode handler for the root layout, replacing the setup that required a second package. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **Exports** — `toggleMode`, `setMode`, `resetMode`, `mode`, `userPrefersMode` and `systemPrefersMode` are re-exported from the package root, alongside `resetConfig`. The docs already referenced these; now they resolve. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **NavigationMenu** — `align` prop (`start` | `center` | `end`, default `center`) places the dropdown under the open trigger. ([#220](https://github.com/ndlabdev/sv5ui/issues/220))

### Changed

- `mode-watcher` moved from `peerDependencies` to `dependencies`, matching every other runtime library. Dark mode now works without installing anything beyond `sv5ui`, including on package managers that do not auto install peers. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))

### Fixed

- **Input** — `leadingSlot` and `trailingSlot` now reserve room in the field, so their content no longer sits on top of the text, and pointer events reach them, so a button placed in a slot is clickable. A decorative `leadingIcon` or `trailingIcon` stays click through, and slot content is inert while the field is disabled or loading. The loading spinner also takes precedence over a slot instead of being swallowed by it. ([#229](https://github.com/ndlabdev/sv5ui/issues/229))
- **Table** — the column resize handle is a focusable `separator` with `aria-valuenow`, arrow key resizing and a larger step while shift is held, plus `Home` and `End` for the bounds. It was mouse only before: no role, no tabindex and no key handler, so keyboard users could not resize a column at all. The drag also moves to the shared pointer hook, so touch and pen work rather than mouse alone. ([#226](https://github.com/ndlabdev/sv5ui/issues/226))
- **ThemeModeButton** — renders both mode icons and lets CSS pick the visible one, so server and client markup are identical. The wrong glyph no longer sticks after a reload in dark mode. The accessible name is now a mode-independent `Toggle theme`. ([#224](https://github.com/ndlabdev/sv5ui/issues/224))
- **Modal**, **Slideover**, **Drawer**, **Popover** — with `portal={false}`, nested floating layers (Select, DatePicker, DropdownMenu, Tooltip, ...) no longer hide behind the container when an ancestor has a `z-index` above 50. ([#217](https://github.com/ndlabdev/sv5ui/issues/217))
- **DatePicker**, **DateRangePicker** — the calendar is anchored to the field instead of the calendar icon, so it opens under the field's start edge. ([#218](https://github.com/ndlabdev/sv5ui/issues/218))
- **NavigationMenu** — the dropdown opens under the trigger that opened it, slides between triggers and stays inside the menu. The 8px gap under the items is now reserved only while the list overflows. ([#220](https://github.com/ndlabdev/sv5ui/issues/220))
- **Tabs** — the indicator follows the active tab when the text direction flips between `ltr` and `rtl`. ([#216](https://github.com/ndlabdev/sv5ui/issues/216))

## [2.7.0] - 2026-09-09

### Added

- **ImageCropper** — client-side image cropper: `mode="fixed"` pans and zooms behind a centred frame, `mode="box"` drags a frame with eight handles. Rotate, flip, `aspect` ratios, `shape="circle"`, wheel and keyboard control; `crop()` returns a `Blob` and a `File` at source resolution. 5 sizes, 8 colors, 16 `ui` slots. ([#202](https://github.com/ndlabdev/sv5ui/pull/202))
- **Resizable** — draggable panes, horizontal or vertical, nestable. Percentage sizes that survive a window resize, `minSize`/`maxSize` in px or %, collapsible panes, keyboard-driven separators, `storageKey` persistence, `bind:sizes` and an imperative `api`. ([#205](https://github.com/ndlabdev/sv5ui/pull/205))
- **usePointerDrag** — shared drag hook: pointer capture with a `window` fallback, one update per frame, the final position flushed on release, optional `axis` lock. ([#204](https://github.com/ndlabdev/sv5ui/pull/204))
- **useSessionStorage** — the storage hook backed by `sessionStorage`. ([#203](https://github.com/ndlabdev/sv5ui/pull/203))
- **Editor** — `imageCrop` opens the cropper before `onImageUpload`, for the toolbar picker, a paste and a drop alike. ([#210](https://github.com/ndlabdev/sv5ui/pull/210))

### Changed

- **useLocalStorage** — the key may be a getter, and a `null` key turns the hook inert. Adds `storage`, `remove()` and `enabled`; existing calls are unchanged. ([#203](https://github.com/ndlabdev/sv5ui/pull/203))
- **ColorPicker** — the saturation area drags through `usePointerDrag`. Behaviour is unchanged. ([#204](https://github.com/ndlabdev/sv5ui/pull/204))
- **Form** — `validateOn: 'focus'` waits for the first blur before reporting an error, the rule `input` already followed. `eagerValidation` opts a field back in. ([#207](https://github.com/ndlabdev/sv5ui/pull/207))
- **Editor** — the link, image and YouTube dialogs read as forms: labelled required URL field with help text, plus an optional **Display text** for links. ([#208](https://github.com/ndlabdev/sv5ui/pull/208))

### Fixed

- **Editor** — the Insert link dialog no longer opens with "URL is required" already showing. ([#206](https://github.com/ndlabdev/sv5ui/pull/206))
- **Editor** — pasting or dropping an image now calls `onImageUpload`; only the toolbar picker did before. ([#209](https://github.com/ndlabdev/sv5ui/pull/209))

## [2.6.1] - 2026-08-26

### Fixed

- **DropdownMenu**, **Popover** — the arrow now carries its own outline, so the ring flows around it instead of stopping at a borderless triangle with the ring line cutting across its base. New `arrowBorder` `ui` slot on both for overriding the stroke. Tooltip is unaffected: its surface has no ring.

### Changed

- **DropdownMenu docs** — added an Arrow section covering the four sides and custom `width`/`height`, aligned to `center` so the arrow sits under the middle of the menu.

## [2.6.0] - 2026-08-25

### Added

- **ColorPicker** — inline color picker (custom saturation area, bits-ui Slider for the channels): hue and optional `alpha` sliders, preview swatch, eyedropper, editable text field with optional `formatSelect`, and preset `swatches`. Bindable `value` emits `hex`/`rgb`/`hsl` with alpha appended only when translucent; 5 sizes, 8 colors, `onValueChange`/`onValueCommit`, FormField integration, and `ui` overrides for all 16 slots. ([#190](https://github.com/ndlabdev/sv5ui/pull/190))
- **ScrollArea** — scrollable region with a custom overlay scrollbar that renders identically across browsers: `orientation` (`vertical`/`horizontal`/`both`), `type` (`hover`/`scroll`/`auto`/`always`), 4 sizes, 8 colors, optional permanent `track`, fade `transition`, `scrollHideDelay`, `bind:viewportRef` for programmatic scrolling, and `ui` overrides for every slot (`root`, `viewport`, `content`, `scrollbar`, `thumb`, `corner`). ([#188](https://github.com/ndlabdev/sv5ui/pull/188))

### Changed

- **Table** — the table now scrolls inside a ScrollArea on both axes instead of a native scrollbar, so horizontal scrolling looks the same on every platform. Sticky headers, footers and pinned columns are unchanged. New `scrollArea` prop and `scroll` slot. ([#188](https://github.com/ndlabdev/sv5ui/pull/188))
- **Sidebar** — content scrolls through a ScrollArea instead of a native scrollbar, on desktop and in the mobile panel. New `scrollArea` prop. ([#188](https://github.com/ndlabdev/sv5ui/pull/188))
- **Slideover** — the body scrolls through a ScrollArea. New `scrollArea` prop. ([#188](https://github.com/ndlabdev/sv5ui/pull/188))
- **NavigationMenu** — a horizontal menu that overflows now scrolls through a ScrollArea. New `scrollArea` prop and `scroll` slot. ([#188](https://github.com/ndlabdev/sv5ui/pull/188))
- **Lightbox** — the thumbnail strip scrolls through a ScrollArea with a light thumb suited to the dark backdrop. New `scrollArea` prop and `thumbnailsScroll` slot. ([#188](https://github.com/ndlabdev/sv5ui/pull/188))

### Fixed

- **Popover** — the arrow is now painted in the popover surface color instead of inheriting the body text color, so it no longer renders as a black triangle under a light panel. It follows the surface in dark mode too. ([#186](https://github.com/ndlabdev/sv5ui/pull/186))
- **DropdownMenu** — the `arrow` prop now actually draws an arrow. Its slot classes were never passed to the arrow, and `overflow-hidden` on the content clipped it away. The arrow is now painted in the menu surface color, and the content switches to `overflow-visible` only while the arrow is enabled. ([#187](https://github.com/ndlabdev/sv5ui/pull/187))

## [2.5.0] - 2026-08-02

### Added

- **Tree** — hierarchical tree view with multi-select and indeterminate state, full keyboard navigation, and `bind:api`. ([#178](https://github.com/ndlabdev/sv5ui/pull/178))
- **Lightbox** — full-screen viewer for images, video and iframes, with zoom, swipe, thumbnails, captions and slideshow. ([#177](https://github.com/ndlabdev/sv5ui/pull/177))
- **NavigationMenu** — horizontal mega-menu or vertical disclosures, with nested items, active-route detection, and a collapsed icon rail with flyouts. ([#175](https://github.com/ndlabdev/sv5ui/pull/175))
- **Sidebar** — collapsible dashboard sidebar built on NavigationMenu: `sidebar`/`floating`/`inset` variants, icon or offcanvas collapse, persisted state, mobile drawer, and `bind:api` for control from outside. ([#176](https://github.com/ndlabdev/sv5ui/pull/176), [#180](https://github.com/ndlabdev/sv5ui/pull/180))
- **SidebarTrigger** — header button that collapses the sidebar on desktop and opens the mobile menu on small screens. ([#176](https://github.com/ndlabdev/sv5ui/pull/176), [#180](https://github.com/ndlabdev/sv5ui/pull/180))

### Changed

- **Icon** — the default loading spinner is now `lucide:loader-circle`, replacing the deprecated `lucide:loader-2`. It looks the same. ([#181](https://github.com/ndlabdev/sv5ui/pull/181))

### Fixed

- **Icon** — built-in icons now render during SSR instead of loading from the Iconify API after hydration, so they no longer pop in and shift the layout on first paint. They also work offline. Adds ~1.2KB gzip. ([#181](https://github.com/ndlabdev/sv5ui/pull/181))

## [2.4.0] - 2026-07-19

### Added

New form components (all with hidden inputs for native form submission, FormField integration, Input-style variants `outline`/`soft`/`subtle`/`ghost`/`none`, and full `ui` slot overrides):

- **DatePicker** — segmented date input with calendar popover (bits-ui): bindable `value`/`open`/`placeholder`, `granularity` up to seconds with `hourCycle`, min/max and `validate`/`onInvalid`, disabled/unavailable/highlightable matchers, `closeOnDateSelect`, locale-aware, `numberOfMonths`, `weekNumbers`, `calendarVariant` + nested `calendarSlots`. ([#159](https://github.com/ndlabdev/sv5ui/pull/159))
- **DateRangePicker** — range variant of DatePicker (bits-ui): start/end segmented inputs in one field, two-month range calendar with tinted in-range days and hover preview, bindable `value` (`{ start, end }`), `minDays`/`maxDays`, `excludeDisabled`, `closeOnRangeSelect`, hidden `{name}-start`/`{name}-end` inputs, plus the full DatePicker prop surface. ([#160](https://github.com/ndlabdev/sv5ui/pull/160))
- **InputNumber** — numeric input with stepper buttons (custom build): locale-aware formatting/parsing via `@internationalized/number` (`formatOptions`, `locale`), bindable `value` (`number | null`) clamped to `min`/`max` on commit, `step` snapping, press-and-hold repeat, ArrowUp/Down, Home/End and wheel stepping, horizontal/vertical `orientation`, steppers customizable via ButtonProps and slots, `role="spinbutton"`. ([#161](https://github.com/ndlabdev/sv5ui/pull/161))
- **InputTags** — tag input rendering values as removable `Badge`s (custom build): bindable `value` (`string[]`), commit via Enter/`delimiter`/`addOnPaste`/`addOnTab`/`addOnBlur`, duplicate rejection, `max` count and `maxLength` per tag, two-step Backspace with arrow-key tag navigation, per-tag delete buttons, tags customizable via BadgeProps and `tagSlot`, one hidden input per tag (`FormData.getAll`). ([#162](https://github.com/ndlabdev/sv5ui/pull/162))
- **TimeField** — segmented time input (bits-ui): bindable `value`/`placeholder` (`Time`, `CalendarDateTime`, or `ZonedDateTime`; only the time portion is edited), `granularity`, `hourCycle`, min/max and `validate`/`onInvalid`, `readonlySegments`, locale-aware spinbutton segments, customizable trailing clock `icon`. ([#163](https://github.com/ndlabdev/sv5ui/pull/163))

Toggle family (Button-aligned `outline`/`soft`/`subtle`/`ghost` variants, 8 colors, 5 sizes, `ui` slot overrides):

- **Toggle** — pressed-state button (bits-ui): bindable `pressed`, `aria-pressed` semantics (a plain button, unlike Switch), icons/label/children, neutral off state with color applied only when pressed. ([#167](https://github.com/ndlabdev/sv5ui/pull/167))
- **ToggleGroup** — single or multiple selection over toggle items (bits-ui): `type` switches bindable `value` between `string` and `string[]`, `items` + `itemSlot`, `attached` segmented-control look, orientation-aware arrow-key navigation. ([#168](https://github.com/ndlabdev/sv5ui/pull/168))
- **Rating** — star rating input (bits-ui): bindable `value`, `allowHalf`, `readonly`, slider a11y, hidden input + FormField integration, customizable `icon` (new `icons.star`) with `fill` control and optional `activeIcon`. ([#169](https://github.com/ndlabdev/sv5ui/pull/169))

### Changed

- **Calendar** — disabled dates are dimmed with `opacity-50`; `calendarVariants` now styles range-selection states (solid endpoints, tinted in-range band, hover preview), shared by DateRangePicker and Calendar `range` mode. ([#159](https://github.com/ndlabdev/sv5ui/pull/159), [#160](https://github.com/ndlabdev/sv5ui/pull/160))
- **DatePicker / DateRangePicker** — new `timeInput` prop renders segmented time field(s) below the calendar, implies `granularity: 'minute'` when unset, and defaults close-on-select to `false` so the popover stays open for time entry. ([#163](https://github.com/ndlabdev/sv5ui/pull/163))

## [2.3.0] - 2026-07-07

### Added

New components:

- **Tour** — spotlight product tour with floating step panel: per-step `placement`, async `onBeforeNext`/`onBeforePrev` guards, `waitForTarget`, `disabled` steps, centered dialog mode (`target: null`), `header`/`footer`/`content` snippets; responsive and accessible (focus trap, `aria-live`, `prefers-reduced-motion`). ([#144](https://github.com/ndlabdev/sv5ui/pull/144))
- **useTour** — headless Tour controller (`start`/`stop`/`next`/`prev`/`goTo`) with optional `persist` for multi-page tours; single-page usage can use `bind:api` instead. ([#144](https://github.com/ndlabdev/sv5ui/pull/144))
- **Error** — pre-built error page: `error` object (`statusCode`, `statusMessage`, `message` with dedup), `icon`, configurable clear button (`clear`, `redirect`, `onClear` for svelte:boundary reset), full snippet and `ui` overrides. ([#146](https://github.com/ndlabdev/sv5ui/pull/146))

App shell suite — Header, Main, Footer, and Error share one height contract: `theme.css` defines `--ui-header-height` (default `4rem`, set to `0px` when the app has no header):

- **Main** — content container filling the viewport below the header (`min-h-[calc(100svh-var(--ui-header-height,0px))]`). ([#150](https://github.com/ndlabdev/sv5ui/pull/150))
- **Header** — sticky app header sized by the same variable: brand link, `left`/center/`right` areas, mobile menu composing Modal/Slideover/Drawer (`mode` + typed `menu` options), customizable toggle (composed `onclick`, `aria-expanded`), bindable `open`, `autoClose` on route change. ([#151](https://github.com/ndlabdev/sv5ui/pull/151))
- **Footer / FooterColumns** — footer with five Container-aligned areas (mobile stack, lg+ three-column order) plus a link-group grid with `left`/`right` side sections, route-aware active links, and an external-link indicator. ([#152](https://github.com/ndlabdev/sv5ui/pull/152))

Icons config — new defaults: `menu`, `external`.

## [2.2.0] - 2026-06-24

### Added

New SSR-safe Svelte 5 hooks:

- **useEventListener** — declarative event listener with auto-cleanup (foundation for the DOM hooks).
- **useResizeObserver / useElementSize** — observe element size; reactive `width`/`height`.
- **useScrollLock** — lock body scroll without layout shift; ref-counted.
- **useFocusTrap** — trap focus within an element while active; restores focus on exit.
- **useLocalStorage** — reactive, typed `localStorage` with cross-tab sync.
- **useThrottle** — throttle a callback (leading + trailing); companion to `useDebounce`.
- **useIntersectionObserver** — observe viewport intersection; reactive `isIntersecting`.
- **useTimeout / useInterval** — timers with runes teardown; reactive delay, pause/resume.
- **useDebouncedState** — state whose `debounced` mirror lags `current`; built on `useDebounce`.

### Changed

- **Hooks (internal)** — DOM listeners/observers consolidated onto `useEventListener` / `useResizeObserver`; Table, PinInput, and SelectMenu dogfood `useThrottle` / `useTimeout` / `useDebouncedState`. No behavior change.
- **Hooks (types)** — barrel uses `export *`; per-hook return-type interfaces are no longer named exports (still available as inferred types).

### Fixed

- **Packaging** — `dist/*.svelte` now ships as plain JS (TypeScript preprocessed), fixing parse errors with strict bundlers like Rolldown / Vite 8 (`optimizeDeps` + SSR). ([#138](https://github.com/ndlabdev/sv5ui/issues/138))
- **SelectMenu** — fixed console warnings: `hydration_mismatch` (trigger is now a `<div role="button">` so multi-select chips with remove buttons are valid HTML — select it via `[data-combobox-trigger]`), aria-hidden on the focused combobox input (→ `aria-label`), and a blocked autofocus.
- **DropdownMenu / ContextMenu** — checkbox/radio checked indicator icon is now sized to its slot (no more oversized checkmark).

## [2.1.0] - 2026-06-13

### Added

- **Editor** — `onImageUploadError` prop, called when `onImageUpload` rejects (previously upload failures were only logged to the console). Use it to surface errors to the user.
- **Command** — Exported the `CommandGroup` and `CommandItem` types from the package entry, so consumers can type the `groups` data with full type-checking without importing from internal paths.
- **Command** — `CommandProps` now type-checks `id` and `data-*` attributes on the root element (useful as a scoping/anchor target and for test/analytics hooks); previously these were rejected by the type even though `restProps` already reached the root.
- **Input** — Exported the `InputValue` type from the package entry; it is the constraint behind the public `InputProps<T>` generic, so consumers can now name it directly.

### Changed

- **Modal / Slideover / Drawer** — **BREAKING.** The trigger is no longer wrapped in an extra `<button>`. Previously the `children` snippet was rendered inside the component's own trigger button, so passing a `<Button>`/`<Link>` produced an invalid nested `<button>` inside `<button>` (an SSR `node_invalid_placement_ssr` hydration error that can escalate to a hard `The deferred DOM Node could not be resolved` failure). The `children` snippet now receives a `props` argument that you must spread onto your own focusable element, so the trigger ARIA and event handlers land on the real control. Migration:

    ```svelte
    <!-- Before -->
    <Modal title="…">
        <Button>Open</Button>
    </Modal>

    <!-- After -->
    <Modal title="…">
        {#snippet children({ props })}
            <Button {...props}>Open</Button>
        {/snippet}
    </Modal>
    ```

- **Editor** — Halved the serialization work per keystroke: the value-sync effect no longer re-serializes the document to compare it against a value the editor itself just emitted (it short-circuits on its own echo). Previously every edit serialized twice — once to push `value`, then again in the sync effect to compare. Most noticeable for `output="markdown"` and large documents. No API or behavior change.
- **Editor** — The heavy optional extensions are now lazy-loaded via dynamic `import()`: `tiptap-markdown` (only when `output="markdown"`) and the table packages (only when `tables` is enabled). Editors that don't use them no longer pull `markdown-it` (~80 KB gzip) or `prosemirror-tables` (~25 KB gzip) into the bundle — the consumer's bundler now code-splits them into separate chunks loaded on demand. Editors that enable neither still mount **synchronously** (no behavior change); only `markdown`/`tables` editors initialize asynchronously while their chunk loads (toolbar actions are briefly disabled and `bind:api` methods are no-ops until then).
- **Components** — Reduced per-render styling cost: Accordion, Progress, Switch, Stepper, ThemeModeButton, and Skeleton no longer re-instantiate their `tailwind-variants` function on every render (defaults are precomputed/memoized and reused). No API or behavior change.
- **SelectMenu** — The in-dropdown search now debounces filtering (200ms) so large item lists are not re-scanned on every keystroke. Typing stays instant; only the filtered list updates after a short pause. The displayed search term and create-on-Enter are unaffected.
- **Types** — Tightened several public types (no runtime change): the `data-*` passthrough index signatures are now `string | number | boolean | null | undefined` instead of `unknown` (Icon, Tabs, Pagination, Command, Select, SelectMenu, Collapsible), and `Separator` no longer intersects bits-ui's `class` type with `ClassNameValue`.
- **Table** — Internal refactor of `table.utils.ts` (the default sort comparator and pin-offset computation) to bring both functions under the lint complexity limit by extracting small helpers. No API or behavior change.

### Removed

- **Editor** — Removed the unused `toolbarGroup` key from the `ui` slot type; it was computed but never rendered, so setting it had no effect.
- **Badge** — Removed the internal `leadingAvatarSize` key from the `ui` prop type; it was accepted by the type but silently ignored at runtime (mirrors the Button fix in 2.0.0).

### Fixed

- **Editor** — Changing the `output` prop on an already-mounted editor no longer corrupts the content. `output` is read once at mount (it also decides whether the Markdown extension is loaded); it is now applied consistently to serialization, so a runtime change is simply ignored instead of producing a format/extension mismatch. Re-key the component (`{#key output}`) to switch formats.
- **Editor** — The mention (`@`) and slash (`/`) autocomplete popups are now proper ARIA listboxes: each item exposes `role="option"` + `aria-selected`, the listbox has an accessible name, and while a popup is open the editor's contenteditable exposes `aria-controls`, `aria-expanded`, and `aria-activedescendant` (cleared on close) so screen readers announce the highlighted option as the user navigates.
- **Calendar** — The Previous/Next year navigation buttons did nothing on initial render. They advanced an internal `placeholder` that stayed `undefined` until the first month navigation, so the first year click was a no-op. The placeholder is now initialized (from `value` when provided, otherwise today) so year navigation works immediately.
- **RadioGroup** — The legend is now programmatically associated with the radiogroup via `aria-labelledby`, so screen readers announce the group name. Applies to the default text legend; a custom `legendSlot` remains the consumer's responsibility.
- **FileUpload** — Cached blob object URLs are now revoked when the component unmounts. Previously only URLs for files removed from `value` were revoked, so files still present at unmount leaked their object URLs.

### Security

- **Editor** — Image URLs returned by `onImageUpload` are now validated before insertion: relative URLs, `http(s)`, and raster `data:image/*` URIs are allowed, while `javascript:`, `data:text/*`, and `data:image/svg+xml` (an SVG script vector) are rejected (the image is not inserted and a warning is logged). The `value` docs now state that the HTML output is schema-validated but not sanitizer-clean — consumers must sanitize (e.g. with DOMPurify) before rendering it as raw markup elsewhere.

## [2.0.0] - 2026-06-01

### Added

- **Button** — `ButtonProps` now type-checks native `<button>` form attributes (`name`, `value`, `form`, `formaction`, `formenctype`, `formmethod`, `formnovalidate`, `formtarget`, `popovertarget`, `popovertargetaction`) and `<a>` attributes (`download`, `hreflang`, `ping`, `media`, `referrerpolicy`), enabling typed submit buttons and download links that previously raised a type error.
- **Link** — `LinkProps` now type-checks native `<button>` form attributes (`name`, `value`, `form`, `formaction`, `formenctype`, `formmethod`, `formnovalidate`, `formtarget`, `popovertarget`, `popovertargetaction`) and `<a>` attributes (`download`, `hreflang`, `ping`, `media`, `referrerpolicy`), which previously raised a type error.
- **Icon** — `IconProps` now type-checks SVG HTML attributes — `role`, `tabindex`, `aria-*` (`aria-label`, `aria-labelledby`, `aria-describedby`, `aria-hidden`), common event handlers, and `data-*` — which previously raised a type error despite reaching the rendered `<svg>` at runtime. This unblocks typed meaningful (non-decorative) icons and test/data hooks.
- **Collapsible** — `CollapsibleProps` now type-checks root HTML attributes (`id`, `style`, `title`, `role`, `tabindex`, `aria-*`, common event handlers, and `data-*`); they are forwarded to the root element (previously rejected by the type while `restProps` was effectively dead).
- **Separator** — `position` prop (`'start' | 'center' | 'end'`, default `'center'`) controls where the label/icon/avatar/content sits along the separator.
- **Tabs** — `TabsProps` now type-checks root HTML attributes (`id`, `style`, `title`, `role`, `tabindex`, `aria-*`, common event handlers, and `data-*`) and forwards them to the root element; previously these were rejected by the type and no `restProps` were spread.
- **Pagination** — `PaginationProps` now type-checks root HTML attributes (`id`, `style`, `title`, `role`, `tabindex`, `aria-*`, common event handlers, and `data-*`) and forwards them to the root element; previously these were rejected by the type and no `restProps` were spread.
- **Select** — `SelectProps` now type-checks trigger HTML attributes (`style`, `title`, `role`, `tabindex`, `aria-label`, `aria-labelledby`, common event handlers, and `data-*`) and forwards them to the `Select.Trigger`; previously these were rejected by the type and no `restProps` were spread.
- **SelectMenu** — `SelectMenuProps` now type-checks trigger HTML attributes (`style`, `title`, `role`, `tabindex`, `aria-label`, `aria-labelledby`, common event handlers, and `data-*`) and forwards them to the `Combobox.Trigger`; previously these were rejected by the type and no `restProps` were spread.

### Changed

- **DropdownMenu** — **BREAKING:** the trigger `children` snippet is no longer auto-wrapped in a `<span>`. It now receives `{ open, props }` and you must spread `props` onto your own focusable trigger element so the menu's ARIA (`aria-haspopup`, `aria-expanded`, `id`) and event handlers land on the real control instead of a non-semantic wrapper. Migration:

    ```svelte
    <!-- Before -->
    <DropdownMenu {items}>
        <Button>Open</Button>
    </DropdownMenu>

    <!-- After -->
    <DropdownMenu {items}>
        {#snippet children({ props })}
            <Button {...props}>Open</Button>
        {/snippet}
    </DropdownMenu>
    ```

### Removed

- **DropdownMenu** — Removed the unused `name` field from `DropdownMenuRadioGroup`; it was accepted by the type but never read at runtime (radio grouping is keyed by the single `radioGroups[0]` entry).
- **Tabs** — Removed the unused `slot` field from `TabsItem`; it was accepted by the type and documented as enabling dynamic per-item slots, but was never wired to any rendering (setting it had no effect).
- **Select** — Removed the unused `defaultValue` prop; it was accepted by the type but never wired (the component is controlled via `value`), so setting it had no effect.
- **Hooks** — Removed the unused `wireFormEvents` helper from the public API; no component adopted it (they wire `useFormFieldEmit` directly), so it was dead code. Use `useFormFieldEmit` instead.

### Fixed

- **Button** — Loading state with both `leadingIcon` and `trailingIcon` no longer renders a static (non-spinning) loader on the opposite side. The spinner now appears only on the side selected by `trailing`, and the other icon keeps its original glyph.
- **Button** — Removed the internal `leadingAvatarSize` key from the `ui` prop type; it was accepted by the type but silently ignored at runtime.
- **Link** — Caller-passed attributes no longer override the component's disabled-state safety attributes (`role`, `aria-disabled`, `tabindex`) or the computed `target`/`rel`/`aria-current`; `{...restProps}` is now spread before the component's own attributes.
- **Link** — `raw` mode now resolves an array `class` value correctly (via `tailwind-merge`) instead of mis-joining it into comma-separated invalid tokens.
- **AvatarGroup** — Avatars now render in array order left-to-right (the first avatar leftmost and on top). Previously the `flex-row-reverse` layout combined with an un-reversed list displayed them right-to-left (e.g. `[1,2,3]` rendered as `3 2 1`).
- **Alert** — Corrected the `variant` prop's documented default from `'soft'` to `'solid'` to match the actual runtime default.
- **Drawer** — Forward the remaining typed vaul-svelte props that were silently dropped (`setBackgroundColorOnScale`, `fixed`, `defaultOpen`, `disablePreventScroll`, `repositionInputs`, `snapToSequentialPoint`, `container`, `onAnimationEnd`, `preventScrollRestoration`, `autoFocus`). They were accepted by the type but never reached the underlying drawer.
- **Tabs** — The decorative sliding indicator is now marked `aria-hidden="true"` so assistive technologies ignore the empty visual element inside the tablist.
- **Pagination** — The previous/next navigation buttons now have an accessible name (`aria-label` "Previous page" / "Next page"); they were icon-only with no label, so assistive tech announced nothing (the first/last buttons already had names).
- **Pagination** — Removed the dead `firstIcon`/`prevIcon`/`nextIcon`/`lastIcon` keys from the `ui` slot type; they were accepted by the type but silently ignored (navigation icon sizing is handled by the underlying button). The same-named icon-name props (e.g. `prevIcon="lucide:arrow-left"`) are unaffected.
- **Input** — Loading state no longer renders a duplicate, non-spinning loader: when a `trailingIcon` (or both a leading and trailing icon) is present, the spinner now appears only on the side selected by `trailing`, and the opposite side keeps its own icon glyph instead of showing a second static loader.
- **Input** — `avatar` now takes precedence over `leadingIcon` when both are provided, matching the documented behavior; previously the leading icon was shown and the avatar was hidden.
- **SelectMenu** — The in-dropdown search field no longer inherits the surrounding `FormField` context. Previously, when a `SelectMenu` was used inside a `<FormField>`, the search input duplicated the field's `id` (invalid HTML, broke label association) and fired spurious `FormField` validation events while typing.

## [1.8.0] - 2026-05-28

### Added

- **Editor** — Rich-text WYSIWYG editor built on Tiptap v3 + ProseMirror. Available via the sub-export `sv5ui/editor` so Tiptap (~120 KB gzipped) is tree-shaken out of the bundle when not used. Features: 23 toolbar actions (bold/italic/underline/strike/code, h1-h3, lists, blockquote, code block, link, text alignment, undo/redo), config-driven toolbar (`toolbar={['bold', '|', 'h1']}` or `true`/`false`), HTML or JSON output, bindable `value` + imperative `bind:api` (`focus`/`run`/`getValue`/`setValue`/`clear`/`insert`), bubble menu on text selection, `maxLength` + character/word counter, readonly/disabled, autofocus, sticky toolbar, custom snippets (`toolbarSlot`/`bubbleMenuSlot`/`header`/`footer`), and escape-hatch `extensions` / `extensionsOverride` props for arbitrary Tiptap extensions. SSR-safe (Tiptap mounts client-side in `$effect`). 36 tests covering rendering, content I/O, toolbar interactions, imperative API, and variants.
- **Editor (Phase 2)** — Five new feature sets layered on top:
    - **Form integration** — Wires `useFormFieldEmit` so events bubble to `<Form>` for per-field validation; reads `<FormField>` context for `id`/`name`/`error`/`aria-describedby` so a label `for=` targets the inner contenteditable; error state flips the focus ring to `error` color and sets `aria-invalid` on the ProseMirror element.
    - **Image upload** — `image` prop enables the `image` toolbar action and a hidden file input. Pair with `onImageUpload(file) => Promise<url>` to wire your backend upload; falls back to a URL prompt when no handler is provided.
    - **Tables** — `tables` prop enables `@tiptap/extension-table` (resizable). The `table` toolbar action opens an inline dimension picker (hover an 8×8 grid → click to insert).
    - **Mentions** — `onMention(query) => Promise<MentionItem[]>` enables @-style suggestions backed by `@tiptap/extension-mention` + `@tiptap/suggestion`. Custom suggestion popup positioned via `@floating-ui/dom`; keyboard navigation (Up/Down/Enter/Esc). Configurable trigger via `mentionTrigger` (default `'@'`).
    - **Markdown output** — `output="markdown"` serializes via `tiptap-markdown` and accepts pasted markdown.

    New props: `image`, `onImageUpload`, `tables`, `onMention`, `mentionTrigger`, `id`, `name`. New toolbar actions: `image`, `table`. New `EditorOutput` value `'markdown'`. Exports new `MentionItem` type. 8 additional tests bringing total to 45.

- **Editor (Phase 3a)** — Three more features layered on top of Phase 2 plus a security/quality pass:
    - **Slash commands** — Enable via `slash` prop. Typing `/` opens a command palette with built-in actions (paragraph/h1-h3/bullet/ordered/quote/code/divider, plus image/table/YouTube when those flags are on). Customize via `slashCommands={[...]}` and `slashTrigger`. Helper export `buildDefaultSlashCommands({ image, tables, youtube })` for extending defaults.
    - **YouTube embeds** — `youtube` prop enables `@tiptap/extension-youtube` and registers the `youtube` toolbar action.
    - **Drag handle** — `dragHandle` prop enables `@tiptap/extension-drag-handle`. Hover any block (paragraph/heading/list/table) → a grip appears on the left → drag to reorder.
    - **URL prompt modal** — Image / YouTube / Link toolbar actions and slash commands now open a sv5ui `<Modal>` with `<Form>` + `<FormField>` for validation, loading state, and inline errors. Default URL schema enforces `http(s)://`; YouTube actions also enforce a YouTube-host regex.
    - **`markdownAllowHtml` prop** (default `false`) — raw HTML is escaped on markdown serialize/parse unless explicitly opted in.
    - Tiptap moved from `dependencies` → optional `peerDependencies` so non-Editor users pay zero install/bundle cost.

    New props: `slash`, `slashCommands`, `slashTrigger`, `youtube`, `dragHandle`, `markdownAllowHtml`. New toolbar action: `youtube`. New exported helper: `buildDefaultSlashCommands`. New exported type: `SlashCommand`. 9 additional tests bringing total to 54.

- **Banner** — Full-width announcement bar typically rendered at the top of a page or layout. 8 colors, optional `icon`, `title`, inline `actions`, dismiss button (`close`), and clickable mode via `to`/`target` (root becomes `<a>`). When given an `id`, dismissal persists across reloads via `localStorage` (key: `sv5ui-banner-{id}`); without an `id`, dismissal is session-only. Snippets: `leading`, `titleSlot`, `actionsSlot`, `closeSlot`. Per-slot `ui` overrides.
- **Stepper** — Multi-step wizard/progress component. Horizontal or vertical orientation, 5 sizes, 8 colors, `pending`/`active`/`completed` states with `linear` gating (default), bindable imperative `api` (`next` / `prev` / `goTo` / `hasNext` / `hasPrev`) for external Back/Next buttons, roving keyboard navigation, and per-slot `ui` overrides. Pure custom build — no bits-ui primitive.

## [1.7.0] - 2026-05-14

### Added

- **Select / SelectMenu** — `multiple` prop for selecting more than one option. When `true`, `value` becomes `string[]` and the dropdown stays open after each selection. The trigger displays selected labels joined by `separator` (default `, `), and a new `selected` snippet receives `{ items, remove, clear }` for custom rendering such as chips/tags.
- **SelectMenu** — `createItem` prop (`boolean | 'always' | 'lazy'`) lets users add values not present in `items` by typing in the search box. Defaults to `'lazy'` (offered only when no item matches); `'always'` keeps the create option visible. Companion props: `createItemLabel` (string or `(value) => string`), `createItemIcon`, and `onCreate(value)` callback. Created values are tracked internally so the trigger renders their label even if the caller does not push them into `items`. Pressing <kbd>Enter</kbd> from the search input creates when there are no matches.
- **Modal / Slideover** — `size` prop standardizing dimensions to `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` (default `'md'`). For Slideover, `size` controls `max-width` for `left`/`right` sides and `max-height` for `top`/`bottom` sides.
- **Modal / Slideover** — `transition` prop accepts string values `'none' \| 'fade' \| 'slide' \| 'scale'` in addition to the legacy `boolean`. Modal defaults to `'scale'`; Slideover defaults to `'slide'` (side-aware). `true` keeps mapping to the previous default; `false` maps to `'none'`.
- **FileUpload** — `maxSize` (bytes per file) and `maxFiles` (count cap) validation props. Files exceeding either limit are rejected without entering `value`. The root element exposes `data-full` when the `maxFiles` limit is reached.
- **FileUpload** — `onReject(rejected)` callback fires with the list of files that were filtered out by `accept`, `maxSize`, or `maxFiles` during a single drop or input change. New `FileUploadRejection` type exported.
- **Calendar** — `isDateHighlightable` predicate prop for visually marking special dates (holidays, events) without affecting selection or disabled state. Matched cells receive a `data-marked` attribute and render a small dot indicator under the day number; override via the `cellTrigger` slot or `ui.cellTrigger` with the `data-[marked]:` modifier.
- **Calendar** — `maxDays` is now wired through to bits-ui in `type="multiple"` mode (it was already wired for `range`). Set it to cap how many dates the user can pick.
- **PinInput** — `loading` and `loadingIcon` props. When `loading` is true, a spinner overlays the cells and the input is disabled, ideal for OTP verification flows.
- **FileUpload** — `id` is now applied to the focusable element (the dropzone area, or the `Button` when `variant="button"`) so a parent `<FormField>`'s label can target it.
- **Calendar** — new `id` and `name` props on the root. `id` flows to bits-ui's root for label association; `name` is exposed as `data-name` for downstream consumers.
- **Carousel** — Slideshow / carousel component built on [Embla Carousel](https://www.embla-carousel.com). Supports arrows, dots, looping, autoplay (with pause-on-hover/focus/interaction/last-snap), fade transitions, multiple slides per view (`slidesToShow`, `slidesToScroll`), drag-free scrolling, horizontal & vertical orientations, responsive breakpoints, custom `slide`/`dot`/`prevSlot`/`nextSlot` snippets, full `bind:index` + `bind:api` controlled mode, `onIndexChange` / `onSettle` callbacks, size/color/variant tokens, and per-slot `ui` overrides

### Changed

- **FileUpload** — `accept` rejections now also surface through `onReject` (previously silent). No behavior change unless an `onReject` callback is provided.
- **FileUpload / Calendar** — now read the parent `<FormField>` context. Errors propagate to `aria-invalid` + visual highlight (FileUpload) or error color (Calendar), and `aria-describedby` wires up to the FormField's description and error text. Focus, blur, and change events are emitted to the parent `<Form>` when wrapped in a FormField.

### Deprecated

- **Modal** — `fullscreen` prop is now an alias for `size="full"`. Existing code keeps working unchanged; new code should prefer `size="full"`.

## [1.6.0] - 2026-04-06

### Added

- **Form** — Centralized form validation and submission component. Supports Zod 3.24+, Valibot 1.0+, Yup 1.7+ (via Standard Schema) and Joi 17+ (dedicated adapter). Features: custom validate function (sync/async), field-level validation on blur/input/change/focus with per-field debounce and eager-after-first-blur semantics, dirty/touched/blurred field tracking, loading auto-disable, nested forms with cascading validation/setErrors/clear/reset and state merging (full-form and field-scoped), schema transform output, full programmatic API via `bind:api` (submit, validate, clear, reset, setErrors, getErrors, errors, loading, dirty, submitCount)
- **useFormFieldEmit / wireFormEvents** — Helper hooks for custom input components to emit form events (blur, input, change, focus) to the parent Form via the FormField context
- **Input** — `InputValue` generic type (`string | number | bigint | boolean | null | undefined`) and `InputProps<T extends InputValue>` for type-safe `bind:value` inference based on the input `type` attribute
- **FormField** — `eagerValidation`, `validateOnInputDelay`, and `errorPattern` props for fine-grained field-level validation control when used inside a Form

### Changed

- **Input / Textarea / Select / SelectMenu / Checkbox / CheckboxGroup / RadioGroup / Switch / PinInput / Slider** — Wired up form event emission via `useFormFieldEmit`, enabling field-level validation when used inside a `<Form>`. CheckboxGroup and RadioGroup fire focus/blur on the fieldset wrapper (ignoring focus moves between items within the same group). Backward-compatible: no-op when used outside a Form
- **FormField** — Context key migrated from string `'formField'` to an exported Symbol `FORM_FIELD_CONTEXT_KEY` to prevent collisions with unrelated `getContext('formField')` calls from user code or other libraries

## [1.5.1] - 2026-04-02

### Added

- **Table** — `action` prop for applying Svelte actions (e.g. `useInfiniteScroll`) directly on the root element, eliminating the need for a wrapper div
- **Table** — `scrollbar-thin` on root wrapper for thinner scrollbar styling

### Fixed

- **Table** — Sticky header/footer `backdrop-blur-sm` causing rounded corners to be lost (added matching `rounded-t-xl`/`rounded-b-xl`)

## [1.5.0] - 2026-04-02

### Added

- **useMediaQuery** — Reactive media query hook for viewport breakpoints, user preferences (dark mode, reduced motion), and custom queries with SSR-safe initial value
- **useClipboard** — Reactive clipboard hook with auto-reset copied state, configurable timeout, and error handling
- **useFormField** — Hook to access nearest FormField context (name, size, error, ariaId) from any child component, replacing inline getContext boilerplate across 10 form components
- **useClickOutside** — Svelte action to detect clicks outside an element, with enable/disable support
- **useInfiniteScroll** — Reactive infinite scroll hook with Svelte action, auto loading state, configurable threshold, and enable/disable
- **useEscapeKeydown** — Svelte action to listen for Escape key with enable/disable support
- **useDebounce** — Reactive debounce hook with pending state, cancel, and flush support
- **Table** — Full-featured data table with sorting (single/multi), global & column filtering, client/server pagination, row selection (single/multiple with checkbox), column visibility, column pinning (left/right), row pinning, row expanding, column resizing (drag), loading states (replace/overlay), striped/hoverable/sticky variants, custom cell/header/footer snippets, body-top/body-bottom slots, polymorphic root (`as` prop), row hover/contextmenu callbacks, responsive (`contain: inline-size`), dark mode, and configurable sort icons via global config

## [1.4.0] - 2026-03-30

### Added

- **Collapsible** — Expandable/collapsible content panel built on bits-ui with trigger props delegation and animated transitions
- **Command** — Search-enabled command menu with grouped items, keyboard navigation, filtering, `bind:search`, and custom slots
- **Toast** — Notification toasts powered by svelte-sonner with 5 variants (outline, soft, subtle, solid, accent), 7 semantic colors, custom icon/avatar support, and deduplicated toasts
- `scrollbar-thin` utility for visible thin scrollbar on scrollable areas

### Fixed

- Select: add `max-h-60 overflow-y-auto scrollbar-thin` to viewport so long item lists scroll properly
- SelectMenu: add `scrollbar-thin` to viewport for visible scrollbar

## [1.3.0] - 2026-03-28

### Added

- **CheckboxGroup** — Grouped checkboxes with single/multiple selection, per-item disabled state, and FormField integration
- **FileUpload** — Drag-and-drop file upload with preview list/grid, image thumbnails, file size formatting, accept filter, and multiple files support
- **Slider** — Range slider with single/range values, step, orientation, tooltip labels, and FormField integration
- **PinInput** — PIN/OTP input with masking, numeric type filtering, OTP autocomplete, highlight state, and FormField integration
- **SelectMenu** — Searchable multi-select menu with chips, groups, and FormField integration

### Fixed

- FileUpload `data-dragging` attribute now uses empty string instead of boolean
- FileUpload `formatFileSize` preserves trailing zero (`1.0 KB` not `1 KB`)
- Tabs icon test uses `expect.poll` with timeout for async Iconify rendering
- Badge `isIconOnly` logic corrected

## [1.2.0] - 2026-03-26

### Added

- **Select** — Dropdown select with 5 variants, icons, avatars, groups, descriptions, and FormField support
- **Switch** — Toggle switch with 8 colors, 5 sizes, checked/unchecked icons, loading state, and FormField integration
- **Checkbox** — Checkbox with 8 colors, 5 sizes, indeterminate state, custom icons, and FormField integration
- **RadioGroup** — Radio group for single-selection with items API, legend, orientation, and FormField integration
- **Input** — Text input with 5 variants, icons, avatar, loading state, and FormField integration
- **Textarea** — Multi-line text input with 5 variants, icons, autoresize, and FormField integration
- **FormField** — Form control wrapper providing label, description, hint, help, and error handling
- **FieldGroup** — Groups buttons and inputs with seamless borders and shared size/orientation context
- **Calendar** — Date picker calendar with single, multiple, and range selection modes
- **Tabs** — Tabbed interface with content panels, icons, and configurable orientation
- **Pagination** — Page navigation with first/prev/next/last controls, ellipsis, and variant/color support
- **ContextMenu** — Right-click context menu with items, colors, and keyboard navigation
- **DropdownMenu** — Triggered floating menu with items, groups, separators, and sub-menus

### Changed

- Refactored all existing components to a consistent slot/variant structure
- Added `ref` prop with `$bindable(null)` to all components
- Standardized restProps spread order across all components

### Fixed

- Card variant made fully clickable
- Chip component bugs with ref and bindable show
- Separator avatar size moved from TV slots to config defaults
- Alert component architecture improvements
- Avatar replaced status with chip prop, fixed AvatarGroup rounded bug
- Button replaced bits-ui Button.Root with internal Link component
- Tooltip embedded TooltipProvider inside component

## [1.1.0] - 2026-03-22

### Added

- **Accordion** — Expandable sections with single/multiple open modes
- **Modal** — Accessible dialog with overlay, focus trap, and scroll lock
- **Slideover** — Side panel sliding from any edge with inset mode
- **Drawer** — Draggable bottom/side sheet with snap points
- **Tooltip** — Hover tooltip with arrow, keyboard shortcut display, and portal rendering
- **Popover** — Floating interactive content panel with focus management
- **Breadcrumb** — Hierarchical navigation trail with icons and custom separators
- **Skeleton** — Animated loading placeholder
- **Empty** — Empty state with icon, description, and action slots
- **User** — User profile display combining avatar, name, and description
- **Timeline** — Step/sequence visualization with completed, active, and pending states
- **Container** — Responsive max-width wrapper for page content
- **Kbd** — Keyboard shortcut display with OS-aware symbol mapping
- **Progress** — Determinate/indeterminate progress bar with step mode
- **Badge** — Status indicators and tags in 4 variants and 8 colors
- **Chip** — Notification dot indicator with configurable positioning
- **Separator** — Horizontal/vertical divider with optional label, icon, or avatar
- **Card** — Content container with header, body, and footer slots
- **Link** — Smart anchor with automatic active-state detection
- **Alert** — Notification banner with icon, actions, and dismissible support
- Global configuration system with `defineConfig`

## [1.0.0] - 2026-03-18

### Added

- Initial release
- **Button** — Versatile button with 6 variants, loading state, icons, and avatar support
- **Icon** — Iconify wrapper for 200,000+ icons
- **Avatar** — Profile image with auto-generated initials fallback
- **AvatarGroup** — Stacked avatars with overflow count
- **ThemeModeButton** — Light/dark mode toggle
- OKLCH color token system with light/dark mode
- Tailwind CSS 4 + Tailwind Variants integration
- bits-ui and Vaul Svelte headless primitives

[Unreleased]: https://github.com/ndlabdev/sv5ui/compare/v2.13.0...HEAD
[2.13.0]: https://github.com/ndlabdev/sv5ui/compare/v2.12.1...v2.13.0
[2.12.1]: https://github.com/ndlabdev/sv5ui/compare/v2.12.0...v2.12.1
[2.12.0]: https://github.com/ndlabdev/sv5ui/compare/v2.11.0...v2.12.0
[2.11.0]: https://github.com/ndlabdev/sv5ui/compare/v2.10.0...v2.11.0
[2.10.0]: https://github.com/ndlabdev/sv5ui/compare/v2.9.0...v2.10.0
[2.9.0]: https://github.com/ndlabdev/sv5ui/compare/v2.8.0...v2.9.0
[2.8.0]: https://github.com/ndlabdev/sv5ui/compare/v2.7.0...v2.8.0
[2.7.0]: https://github.com/ndlabdev/sv5ui/compare/v2.6.1...v2.7.0
[2.6.1]: https://github.com/ndlabdev/sv5ui/compare/v2.6.0...v2.6.1
[2.6.0]: https://github.com/ndlabdev/sv5ui/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/ndlabdev/sv5ui/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/ndlabdev/sv5ui/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/ndlabdev/sv5ui/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/ndlabdev/sv5ui/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/ndlabdev/sv5ui/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/ndlabdev/sv5ui/compare/v1.8.0...v2.0.0
[1.6.0]: https://github.com/ndlabdev/sv5ui/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/ndlabdev/sv5ui/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/ndlabdev/sv5ui/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/ndlabdev/sv5ui/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/ndlabdev/sv5ui/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/ndlabdev/sv5ui/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/ndlabdev/sv5ui/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/ndlabdev/sv5ui/releases/tag/v1.0.0
