/**
 * SV5UI Global Configuration
 *
 * @example
 * ```ts
 * import { defineConfig } from 'sv5ui'
 *
 * defineConfig({
 *     button: {
 *         defaultVariants: { variant: 'outline', color: 'secondary' },
 *         slots: { base: 'shadow-md', label: 'font-bold' }
 *     },
 *     avatar: {
 *         defaultVariants: { size: 'lg' },
 *         slots: { root: 'ring-2 ring-primary' }
 *     },
 *     icons: { loading: 'svg-spinners:ring-resize' }
 * })
 * ```
 */

// ==================== ICONS DEFAULTS ====================

/**
 * Default icons used across components
 */
export const iconsDefaults = {
    loading: 'lucide:loader-circle',
    chevronDown: 'lucide:chevron-down',
    chevronLeft: 'lucide:chevron-left',
    chevronRight: 'lucide:chevron-right',
    chevronsLeft: 'lucide:chevrons-left',
    chevronsRight: 'lucide:chevrons-right',
    ellipsis: 'lucide:ellipsis',
    close: 'lucide:x',
    menu: 'lucide:menu',
    external: 'lucide:arrow-up-right',
    check: 'lucide:check',
    light: 'lucide:sun',
    dark: 'lucide:moon',
    upload: 'lucide:upload',
    file: 'lucide:file',
    zoomIn: 'lucide:zoom-in',
    trash: 'lucide:trash-2',
    search: 'lucide:search',
    star: 'lucide:star',
    folder: 'lucide:folder',
    folderOpen: 'lucide:folder-open',
    sortAsc: 'lucide:chevron-up',
    sortDesc: 'lucide:chevron-down',
    sortDefault: 'lucide:chevrons-up-down',
    panelLeft: 'lucide:panel-left',
    eyeDropper: 'lucide:pipette',
    passwordShow: 'lucide:eye',
    passwordHide: 'lucide:eye-off'
}

// ==================== TYPES ====================

/** Deep partial type for config objects */
type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

/** Generic component config shape */
export type UIConfig = {
    [key: string]: DeepPartial<Record<string, unknown>> | undefined
    icons?: DeepPartial<typeof iconsDefaults>
}

// ==================== GLOBAL STATE ====================

let globalConfig: UIConfig = {}
let cachedConfigs = new Map<string, WeakMap<object, unknown>>()

// ==================== PUBLIC API ====================

/**
 * Define global configuration for SV5UI components
 */
export function defineConfig(config: UIConfig): void {
    globalConfig = config
    cachedConfigs = new Map()
}

/**
 * Get the current global configuration
 */
export function getConfig(): UIConfig {
    return globalConfig
}

/**
 * Reset configuration to defaults
 */
export function resetConfig(): void {
    globalConfig = {}
    cachedConfigs = new Map()
}

// ==================== COMPONENT CONFIG GETTER ====================

/**
 * Deep merge utility for config objects
 */
function deepMerge<T extends Record<string, unknown>>(target: T, source: DeepPartial<T>): T {
    const result = { ...target } as T
    for (const key in source) {
        const sourceValue = source[key]
        const targetValue = target[key]
        if (
            sourceValue !== undefined &&
            typeof sourceValue === 'object' &&
            sourceValue !== null &&
            !Array.isArray(sourceValue) &&
            typeof targetValue === 'object' &&
            targetValue !== null &&
            !Array.isArray(targetValue)
        ) {
            result[key] = deepMerge(
                targetValue as Record<string, unknown>,
                sourceValue as DeepPartial<Record<string, unknown>>
            ) as T[Extract<keyof T, string>]
        } else if (sourceValue !== undefined) {
            result[key] = sourceValue as T[Extract<keyof T, string>]
        }
    }
    return result
}

/**
 * Get the defaults of a component merged with what `defineConfig()` set under its name.
 *
 * Packages that build on sv5ui call it with their own name and defaults, so one
 * `defineConfig()` call configures them too. The result is cached per name and
 * per `defaults` object until the next `defineConfig()` or `resetConfig()`, so two
 * packages that use the same name with different defaults each get their own.
 *
 * @example
 * ```ts
 * import { getComponentConfig } from 'sv5ui'
 *
 * const config = getComponentConfig('editor', {
 *     defaultVariants: { variant: 'outline' },
 *     slots: {} as Partial<Record<'root' | 'toolbar', string>>
 * })
 * ```
 */
export function getComponentConfig<T extends Record<string, unknown>>(
    component: string,
    defaults: T
): T {
    let byDefaults = cachedConfigs.get(component)
    if (!byDefaults) {
        byDefaults = new WeakMap()
        cachedConfigs.set(component, byDefaults)
    }
    if (!byDefaults.has(defaults)) {
        const userConfig = globalConfig[component]
        byDefaults.set(
            defaults,
            userConfig
                ? deepMerge(
                      defaults as Record<string, unknown>,
                      userConfig as DeepPartial<Record<string, unknown>>
                  )
                : defaults
        )
    }
    return byDefaults.get(defaults) as T
}
