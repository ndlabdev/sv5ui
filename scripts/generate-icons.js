import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getIconData } from '@iconify/utils'
import lucide from '@iconify-json/lucide/icons.json' with { type: 'json' }
import { iconsDefaults } from '../src/lib/config.ts'

const sources = { lucide }

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const componentsDir = resolve(root, 'src/lib/components')
const editorDir = join(componentsDir, 'Editor') + sep
const sharedOutput = join(componentsDir, 'Icon', 'bundled.ts')
const editorOutput = join(componentsDir, 'Editor', 'editor.icons.ts')

const transformDefaults = { left: 0, top: 0, rotate: 0, hFlip: false, vFlip: false }

const iconLiteral = new RegExp(`(['"\`])((?:${Object.keys(sources).join('|')}):[a-z0-9-]+)\\1`, 'g')
const commentLine = /^\s*(\*|\/\*|\/\/|<!--)/

function isScanned(file) {
    return (
        /\.(svelte|ts)$/.test(file) &&
        !/\.(spec|types)\.ts$/.test(file) &&
        file !== sharedOutput &&
        file !== editorOutput
    )
}

function hardCodedNames(file) {
    return readFileSync(file, 'utf8')
        .split('\n')
        .filter((line) => !commentLine.test(line))
        .flatMap((line) => [...line.matchAll(iconLiteral)].map((match) => match[2]))
}

function pickIcon(source, name, { prefix, width, height }) {
    const data = getIconData(source, name)

    if (!data) throw new Error(`Icon "${prefix}:${name}" does not exist in @iconify-json/${prefix}`)

    const icon = { body: data.body }

    if (data.width !== width) icon.width = data.width
    if (data.height !== height) icon.height = data.height

    for (const [prop, fallback] of Object.entries(transformDefaults)) {
        if (data[prop] !== undefined && data[prop] !== fallback) icon[prop] = data[prop]
    }

    return icon
}

function buildCollections(names) {
    const namesByPrefix = new Map()

    for (const value of names) {
        const [prefix, name] = value.split(':')

        if (!namesByPrefix.has(prefix)) namesByPrefix.set(prefix, new Set())
        namesByPrefix.get(prefix).add(name)
    }

    return [...namesByPrefix.keys()].sort().map((prefix) => {
        const source = sources[prefix]

        if (!source) {
            throw new Error(
                `sv5ui uses the "${prefix}" collection, which this script does not load. ` +
                    `Install "@iconify-json/${prefix}" and add it to the "sources" map above.`
            )
        }

        const width = source.width ?? 16
        const height = source.height ?? 16
        const collection = { prefix, width, height, icons: {} }

        for (const name of [...namesByPrefix.get(prefix)].sort()) {
            collection.icons[name] = pickIcon(source, name, collection)
        }

        return collection
    })
}

function writeCollections(output, exportName, typesPath, names) {
    const collections = buildCollections(names)
    const contents = `import type { BundledIconCollection } from '${typesPath}'

export const ${exportName}: BundledIconCollection[] = ${JSON.stringify(collections)}
`

    writeFileSync(output, contents)

    const total = collections.reduce((sum, { icons }) => sum + Object.keys(icons).length, 0)

    console.log(
        `Generated ${output.replace(`${root}${sep}`, '')}: ` +
            `${total} icons across ${collections.length} collection(s), ` +
            `${(Buffer.byteLength(contents) / 1024).toFixed(1)}KB`
    )
}

for (const [key, value] of Object.entries(iconsDefaults)) {
    if (!/^[^:]+:[^:]+$/.test(value)) {
        throw new Error(`iconsDefaults.${key} is not a valid icon name: "${value}"`)
    }
}

const files = readdirSync(componentsDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .filter(isScanned)

const sharedNames = new Set([
    ...Object.values(iconsDefaults),
    ...files.filter((file) => !file.startsWith(editorDir)).flatMap(hardCodedNames)
])

const editorNames = new Set(
    files
        .filter((file) => file.startsWith(editorDir))
        .flatMap(hardCodedNames)
        .filter((name) => !sharedNames.has(name))
)

writeCollections(sharedOutput, 'bundledIcons', './icon.types.js', sharedNames)
writeCollections(editorOutput, 'editorIcons', '../Icon/icon.types.js', editorNames)
