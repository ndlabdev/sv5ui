import { addIcon } from '@iconify/svelte'
import type { IconDataMap } from './icon.types.js'

export function registerIcons(icons: IconDataMap): void {
    for (const [name, icon] of Object.entries(icons)) {
        if (!name.includes(':') || !addIcon(name, icon)) {
            throw new Error(`registerIcons: "${name}" is not a valid icon, expected "prefix:name"`)
        }
    }
}
