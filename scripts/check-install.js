import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const toolchains = {
    2: { '@sveltejs/kit': '^2.12.0', '@sveltejs/vite-plugin-svelte': '^6.0.0', vite: '^7.0.0' },
    3: { '@sveltejs/kit': '^3.0.0', '@sveltejs/vite-plugin-svelte': '^7.0.0', vite: '^8.0.0' }
}

const [major] = process.argv.slice(2)
const toolchain = toolchains[major]

if (!toolchain) {
    throw new Error(`Usage: node scripts/check-install.js <${Object.keys(toolchains).join('|')}>`)
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const app = mkdtempSync(join(tmpdir(), `sv5ui-kit-${major}-`))

const files = {
    'package.json': JSON.stringify({ name: 'app', private: true, type: 'module' }),
    'vite.config.js': `import tailwindcss from '@tailwindcss/vite'
import { sveltekit } from '@sveltejs/kit/vite'

export default { plugins: [tailwindcss(), sveltekit()] }
`,
    'src/app.html': `<!doctype html>
<html lang="en">
    <head>%sveltekit.head%</head>
    <body>%sveltekit.body%</body>
</html>
`,
    'src/app.css': `@import 'tailwindcss';
@import 'sv5ui/theme.css';
`,
    'src/routes/+layout.svelte': `<script>
    import '../app.css'
    import { ThemeMode } from 'sv5ui'
    let { children } = $props()
</script>

<ThemeMode />
{@render children()}
`,
    'src/routes/+page.js': 'export const prerender = true\n',
    'src/routes/+page.svelte': `<script>
    import { Button, DatePicker, Link, Select } from 'sv5ui'
</script>

<Link href="/" exact>Home</Link>
<Button label="It works" />
<Select items={[{ label: 'One', value: '1' }]} />
<DatePicker />
`
}

function run(command, args, cwd) {
    return execFileSync(command, args, {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'inherit']
    })
}

try {
    for (const [path, contents] of Object.entries(files)) {
        mkdirSync(dirname(join(app, path)), { recursive: true })
        writeFileSync(join(app, path), contents)
    }

    const [{ filename }] = JSON.parse(
        run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', app], root)
    )
    const packages = {
        svelte: '^5.33.0',
        tailwindcss: '^4.0.0',
        '@tailwindcss/vite': '^4.0.0',
        ...toolchain
    }
    const specs = Object.entries(packages).map(([name, range]) => `${name}@${range}`)

    run('npm', ['install', '--no-audit', '--no-fund', join(app, filename), ...specs], app)
    run('npx', ['vite', 'build'], app)

    const html = readFileSync(join(app, '.svelte-kit/output/prerendered/pages/index.html'), 'utf8')

    for (const expected of ['It works', 'aria-current="page"', '<svg']) {
        if (!html.includes(expected)) throw new Error(`The page does not contain ${expected}`)
    }

    const { version } = JSON.parse(
        readFileSync(join(app, 'node_modules/@sveltejs/kit/package.json'), 'utf8')
    )
    console.log(`sv5ui installs, builds and renders on SvelteKit ${version}`)
} finally {
    rmSync(app, { recursive: true, force: true })
}
