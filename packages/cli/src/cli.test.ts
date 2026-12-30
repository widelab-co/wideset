import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main, shellArg } from './cli.mjs';
import {
  addAgentsPointer,
  addClaudeImport,
  addPathAlias,
  addStyleImports,
  addViteAlias,
  detectProject,
  parseJsonc,
  unsupportedTailwind,
  withRegistry,
} from './project.mjs';
import { registryBase, suggest } from './registry.mjs';
import { assertSafeArgs, SHADCN_VERSION } from './shadcn.mjs';
import { isSameCode } from './shared-files.mjs';
import { isUntouched, itemsLosingClasses } from './stylesheets.mjs';

// Files as `npm create vite@latest -- --template react-ts` writes them (create-vite 9).
const VITE_TSCONFIG_APP = `{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    /* Linting */
    "noUnusedLocals": true
  },
  "include": ["src"]
}
`;
const VITE_CONFIG = `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
`;
const VITE_MAIN = `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
`;

const REGISTRY = 'http://registry.test/r';
const INDEX = {
  name: 'wideset',
  items: [
    { name: 'button', type: 'registry:ui', description: 'Buttons trigger actions.' },
    { name: 'select', type: 'registry:ui', description: 'Pick one option from a list.' },
    { name: 'block-calendar', type: 'registry:block', description: 'A month calendar.' },
    { name: 'block-styles', type: 'registry:item', description: 'Block layout.' },
    { name: 'skills', type: 'registry:item', description: 'Agent skills.' },
    { name: 'skills-claude', type: 'registry:item', description: 'Agent skills for Claude.' },
    { name: 'styles', type: 'registry:item', description: 'Compiled CSS.' },
    { name: 'utils', type: 'registry:lib', description: 'cn()' },
  ],
};
const fakeFetch = (async (url: string) => {
  if (url !== `${REGISTRY}/registry.json`) return { ok: false, status: 404 };
  return { ok: true, json: async () => INDEX };
}) as unknown as typeof fetch;

let dir: string;
const write = (path: string, content: string) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), content);
};
const read = (path: string) => readFileSync(join(dir, path), 'utf8');

// What the fake shadcn writes for @wideset/font; 'missing' is a registry without the item.
const FONT_CSS = "@import '@fontsource-variable/inter';\n";
let fontRegistry: 'present' | 'missing' = 'present';

function viteApp() {
  write(
    'package.json',
    JSON.stringify({ name: 'app', devDependencies: { vite: '^8.0.0', typescript: '~6.0.2' } }),
  );
  write('tsconfig.json', '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }\n');
  write('tsconfig.app.json', VITE_TSCONFIG_APP);
  write('vite.config.ts', VITE_CONFIG);
  write('src/main.tsx', VITE_MAIN);
}

async function run(argv: string[]) {
  const out: string[] = [];
  const err: string[] = [];
  const shadcn: string[][] = [];
  const code = await main(argv, {
    cwd: dir,
    env: {},
    log: (line: string) => out.push(line),
    error: (line: string) => err.push(line),
    runShadcn: async (args: string[]) => {
      shadcn.push(args);
      if (args.includes('@wideset/font')) {
        if (fontRegistry === 'missing') throw new Error('item not found: @wideset/font');
        write('src/styles/wideset-font.css', FONT_CSS);
      }
    },
    fetchImpl: fakeFetch,
    columns: 200,
  });
  return { code, out: out.join('\n'), err: err.join('\n'), shadcn };
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'wideset-cli-'));
  fontRegistry = 'present';
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('parseJsonc', () => {
  it('drops comments and trailing commas but keeps // inside strings', () => {
    expect(parseJsonc('{ /* a */ "url": "https://x.test/r", // b\n "list": [1, 2,], }')).toEqual({
      url: 'https://x.test/r',
      list: [1, 2],
    });
  });
});

describe('addPathAlias', () => {
  it('adds @/* to create-vite tsconfig.app.json and keeps its comments', () => {
    const { text, changed } = addPathAlias(VITE_TSCONFIG_APP, './src/*');
    expect(changed).toBe(true);
    expect(text).toContain('/* Bundler mode */');
    expect(parseJsonc(text).compilerOptions.paths).toEqual({ '@/*': ['./src/*'] });
  });

  it('adds @/* next to existing paths', () => {
    const { text } = addPathAlias(
      '{ "compilerOptions": { "paths": { "~/*": ["./x/*"] } } }',
      './*',
    );
    expect(parseJsonc(text).compilerOptions.paths).toEqual({ '@/*': ['./*'], '~/*': ['./x/*'] });
  });

  it('handles empty compilerOptions and a missing compilerOptions', () => {
    expect(parseJsonc(addPathAlias('{ "compilerOptions": {} }', './*').text)).toEqual({
      compilerOptions: { paths: { '@/*': ['./*'] } },
    });
    expect(parseJsonc(addPathAlias('{ "files": [] }', './*').text).compilerOptions.paths).toEqual({
      '@/*': ['./*'],
    });
  });

  it('leaves an existing @/* alone and reports it', () => {
    const source = '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }';
    expect(addPathAlias(source, './src/*')).toEqual({
      text: source,
      changed: false,
      existing: './*',
    });
  });
});

describe('addViteAlias', () => {
  it('adds resolve.alias and the fileURLToPath import in the file style', () => {
    const { text, changed } = addViteAlias(VITE_CONFIG, 'src');
    expect(changed).toBe(true);
    expect(text.split('\n')[0]).toBe("import { fileURLToPath } from 'node:url'");
    expect(text).toContain(
      "resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },",
    );
    expect(text).toContain('plugins: [react()],');
  });

  it('uses semicolons when the file does', () => {
    const { text } = addViteAlias(VITE_CONFIG.replace(/'\n/g, "';\n"), 'src');
    expect(text.split('\n')[0]).toBe("import { fileURLToPath } from 'node:url';");
  });

  it('leaves an existing @ alias alone', () => {
    const source = VITE_CONFIG.replace(
      'plugins',
      "resolve: { alias: { '@': '/src' } },\n  plugins",
    );
    expect(addViteAlias(source, 'src')).toEqual({ text: source, changed: false });
  });

  it('leaves a config using vite-tsconfig-paths alone', () => {
    const source = `import tsconfigPaths from 'vite-tsconfig-paths'\n${VITE_CONFIG}`;
    expect(addViteAlias(source, 'src')).toEqual({ text: source, changed: false });
  });

  it('asks for a manual edit when resolve exists or the config is not defineConfig({…})', () => {
    expect(
      addViteAlias(VITE_CONFIG.replace('plugins', 'resolve: {},\n  plugins'), 'src').manual,
    ).toBe(true);
    expect(addViteAlias('export default { plugins: [] }', 'src').manual).toBe(true);
  });
});

describe('addStyleImports', () => {
  it('prepends the imports in the file style, once', () => {
    const first = addStyleImports(VITE_MAIN, ['@/styles/wideset.css']);
    expect(first.text.split('\n')[0]).toBe("import '@/styles/wideset.css'");
    expect(addStyleImports(first.text, ['@/styles/wideset.css'])).toEqual({
      text: first.text,
      changed: false,
    });
  });

  it('appends after a multi-line last import, and after one with no trailing newline', () => {
    const multi =
      "import './index.css'\nimport {\n  App,\n  Other,\n} from './App.tsx'\n\nrender()\n";
    expect(addStyleImports(multi, ['@/styles/wideset-font.css'], { last: true }).text).toBe(
      "import './index.css'\nimport {\n  App,\n  Other,\n} from './App.tsx'\nimport '@/styles/wideset-font.css'\n\nrender()\n",
    );
    expect(addStyleImports("import './a.css'", ['@/styles/b.css'], { last: true }).text).toBe(
      "import './a.css'\nimport '@/styles/b.css'\n",
    );
  });

  it('keeps a directive first and follows double quotes and semicolons', () => {
    const { text } = addStyleImports('"use client";\nimport "./globals.css";\n', [
      '@/styles/wideset.css',
    ]);
    expect(text).toBe('"use client";\nimport "@/styles/wideset.css";\nimport "./globals.css";\n');
  });
});

describe('withRegistry', () => {
  const url = `${REGISTRY}/{name}.json`;

  it('adds the namespace and keeps the rest of a shadcn components.json', () => {
    const { config, changed } = withRegistry({ style: 'new-york', registries: { '@x': 'y' } }, url);
    expect(changed).toBe(true);
    expect(config).toEqual({ style: 'new-york', registries: { '@x': 'y', '@wideset': url } });
  });

  it('keeps an existing @wideset URL unless asked to replace it', () => {
    const config = { registries: { '@wideset': 'http://other.test/r/{name}.json' } };
    expect(withRegistry(config, url).changed).toBe(false);
    expect(withRegistry(config, url, { replace: true }).config.registries['@wideset']).toBe(url);
  });
});

describe('registry helpers', () => {
  it('normalises every form of the registry URL', () => {
    for (const input of [REGISTRY, `${REGISTRY}/`, `${REGISTRY}/{name}.json`]) {
      expect(registryBase(input)).toBe(REGISTRY);
    }
    expect(() => registryBase('registry.test/r')).toThrow(/http/);
  });

  it('suggests close names only', () => {
    expect(suggest('buton', ['button', 'select'])).toBe('button');
    expect(suggest('xyz', ['button', 'select'])).toBeNull();
  });
});

describe('detectProject', () => {
  it('reads a create-vite app', () => {
    viteApp();
    expect(detectProject(dir)).toMatchObject({
      framework: 'vite',
      srcDir: 'src',
      entry: 'src/main.tsx',
      tsconfig: 'tsconfig.app.json',
      viteConfig: 'vite.config.ts',
      hasTailwind: false,
    });
  });

  it('reads a Next.js app with and without src/', () => {
    write(
      'package.json',
      JSON.stringify({ dependencies: { next: '16.0.0' }, devDependencies: { tailwindcss: '4' } }),
    );
    write('tsconfig.json', '{}');
    write('app/layout.tsx', '');
    expect(detectProject(dir)).toMatchObject({
      framework: 'next',
      srcDir: '.',
      entry: 'app/layout.tsx',
      css: 'app/globals.css',
      hasTailwind: true,
    });
    rmSync(join(dir, 'app'), { recursive: true });
    write('src/app/layout.tsx', '');
    expect(detectProject(dir)).toMatchObject({ srcDir: 'src', entry: 'src/app/layout.tsx' });
  });

  it('explains what to do outside a project', () => {
    expect(() => detectProject(dir)).toThrow(/No package.json/);
  });
});

describe('unsupportedTailwind', () => {
  it.each(['3.4.19', '^3.4.0', '~3.4', '3', '3.x', 'v3.4.1', '^2.2.19', '3.0.0-alpha.1'])(
    'rejects %s',
    (tailwindVersion) => {
      expect(unsupportedTailwind({ tailwindVersion })).toContain(
        `uses Tailwind CSS ${tailwindVersion}, which Wideset does not support`,
      );
    },
  );

  it.each([
    null,
    '4.1.0',
    '^4',
    '4.0.0-beta.1',
    '10.0.0',
    '0.0.0-insiders.Xe4b450a',
    'latest',
    'catalog:',
    '>=3',
    '^3 || ^4',
  ])('accepts %s', (tailwindVersion) => {
    expect(unsupportedTailwind({ tailwindVersion })).toBeNull();
  });
});

describe('wideset init', () => {
  const useTailwind = (range: string, installed?: string) => {
    viteApp();
    write('package.json', JSON.stringify({ devDependencies: { vite: '8', tailwindcss: range } }));
    if (installed) {
      write('node_modules/tailwindcss/package.json', JSON.stringify({ version: installed }));
    }
  };

  it.each(['init', 'init --dry-run', 'add button'])(
    'stops before changing a project on Tailwind v3 (%s)',
    async (command) => {
      useTailwind('^3.4.0', '3.4.19');
      const { code, err, shadcn } = await run([...command.split(' '), '--registry', REGISTRY]);
      expect(code).toBe(1);
      expect(err).toContain('This project uses Tailwind CSS 3.4.19');
      expect(err).toContain('https://tailwindcss.com/docs/upgrade-guide');
      expect(shadcn).toEqual([]);
      expect(existsSync(join(dir, 'components.json'))).toBe(false);
      expect(read('src/main.tsx')).toBe(VITE_MAIN);
      expect(read('tsconfig.app.json')).toBe(VITE_TSCONFIG_APP);
    },
  );

  const useMonorepo = (range: string, installedAtRoot: string) => {
    useTailwind(range, installedAtRoot);
    for (const file of ['package.json', 'tsconfig.app.json', 'vite.config.ts', 'src/main.tsx']) {
      write(`apps/web/${file}`, read(file));
    }
    return ['--cwd', join(dir, 'apps/web')];
  };

  it('finds Tailwind installed at the root of a monorepo', async () => {
    const { code, err } = await run(['init', ...useMonorepo('catalog:', '3.4.19')]);
    expect(code).toBe(1);
    expect(err).toContain('This project uses Tailwind CSS 3.4.19');
  });

  it.each([
    ['^4.1.0', '3.4.19', 0],
    ['^3.4.0', '4.1.0', 1],
  ])('with %s declared, ignores %s at the root of a monorepo', async (range, atRoot, exit) => {
    const inApp = useMonorepo(range, atRoot);
    expect((await run(['init', '--registry', REGISTRY, ...inApp])).code).toBe(exit);
    expect(JSON.parse((await run(['info', '--json', ...inApp])).out).tailwind).toEqual({
      version: range,
      v4: exit === 0,
    });
  });

  it('goes by the installed Tailwind, not the range in package.json', async () => {
    useTailwind('>=3', '3.4.19');
    expect((await run(['init', '--registry', REGISTRY])).code).toBe(1);
    useTailwind('>=3', '4.1.0');
    expect((await run(['init', '--registry', REGISTRY])).code).toBe(0);
  });

  it('sets up a create-vite app and adds the stylesheets through shadcn', async () => {
    viteApp();
    const { code, shadcn } = await run(['init', '--registry', REGISTRY]);
    expect(code).toBe(0);

    const config = JSON.parse(read('components.json'));
    expect(config).toMatchObject({
      rsc: false,
      tailwind: { css: 'src/index.css' },
      registries: { '@wideset': `${REGISTRY}/{name}.json` },
    });
    expect(parseJsonc(read('tsconfig.app.json')).compilerOptions.paths['@/*']).toEqual(['./src/*']);
    expect(read('vite.config.ts')).toContain("'@': fileURLToPath");
    // No Tailwind in a fresh Vite app, so it gets the reset, imported before the styles.
    expect(shadcn).toEqual([
      ['add', '--yes', '--overwrite', '--silent', '@wideset/preflight', '@wideset/styles'],
      ['add', '--yes', '--silent', '@wideset/font'],
    ]);
    expect(read('src/main.tsx').split('\n').slice(0, 2)).toEqual([
      "import '@/styles/wideset-preflight.css'",
      "import '@/styles/wideset.css'",
    ]);
  });

  it('adds Inter and imports it after the stylesheets the template already imports', async () => {
    viteApp();
    await run(['init', '--registry', REGISTRY]);
    const imports = read('src/main.tsx').trimEnd().split('\n');
    expect(imports.at(-1)).toBe("import '@/styles/wideset-font.css'");
    expect(imports.indexOf("import './index.css'")).toBeLessThan(imports.length - 1);
  });

  it('--no-font leaves the page font alone', async () => {
    viteApp();
    const { shadcn, out } = await run(['init', '--registry', REGISTRY, '--no-font']);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(read('src/main.tsx')).not.toContain('wideset-font');
    expect(out).toContain('font: left as it is (--no-font)');
  });

  it('keeps a font the project brought itself', async () => {
    viteApp();
    write(
      'package.json',
      JSON.stringify({
        devDependencies: { vite: '^8.0.0' },
        dependencies: { '@fontsource-variable/geist': '^5.0.0' },
      }),
    );
    const { shadcn, out } = await run(['init', '--registry', REGISTRY]);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(out).toContain('font: kept yours (@fontsource-variable/geist)');
  });

  it('does not bring the font back once its file was deleted', async () => {
    viteApp();
    await run(['init', '--registry', REGISTRY]);
    expect(read('src/styles/wideset-font.css')).toBe(FONT_CSS);
    rmSync(join(dir, 'src/styles/wideset-font.css'));
    write('src/main.tsx', read('src/main.tsx').replace("import '@/styles/wideset-font.css'\n", ''));
    const { shadcn, out } = await run(['init']);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(read('src/main.tsx')).not.toContain('wideset-font');
    expect(out).toContain('font: left as it is');
  });

  it('does not bring the import back once only the import was removed', async () => {
    viteApp();
    await run(['init', '--registry', REGISTRY]);
    write('src/main.tsx', read('src/main.tsx').replace("import '@/styles/wideset-font.css'\n", ''));
    const { shadcn } = await run(['init']);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(read('src/main.tsx')).not.toContain('wideset-font');
    expect(read('src/styles/wideset-font.css')).toBe(FONT_CSS);
  });

  it('finishes with a warning when the registry has no font item', async () => {
    viteApp();
    fontRegistry = 'missing';
    const { code, out } = await run(['init', '--registry', REGISTRY]);
    expect(code).toBe(0);
    expect(out).toContain('! font: could not add @wideset/font');
    expect(out).toContain('Load a variable font');
    expect(read('src/main.tsx')).toContain("import '@/styles/wideset.css'");
    expect(read('src/main.tsx')).not.toContain('wideset-font');
    expect(read('components.json')).toContain('@wideset');
  });

  it('keeps a font the entry loads itself through --font-ws-sans', async () => {
    viteApp();
    write(
      'src/main.tsx',
      read('src/main.tsx').replace(
        "import './index.css'",
        "import './index.css'\nconst inter = Inter({ subsets: ['latin'], variable: '--font-ws-sans' })",
      ),
    );
    const { shadcn, out } = await run(['init', '--registry', REGISTRY]);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(read('src/main.tsx')).not.toContain('wideset-font');
    expect(out).toContain('font: kept yours (src/main.tsx sets --font-ws-sans)');
  });

  it('still adds Inter when the entry only reads --font-ws-sans', async () => {
    viteApp();
    write(
      'src/main.tsx',
      read('src/main.tsx').replace(
        "import './index.css'",
        "import './index.css'\ndocument.body.style.fontFamily = 'var(--font-ws-sans)'",
      ),
    );
    const { shadcn, out } = await run(['init', '--registry', REGISTRY]);
    expect(shadcn.flat()).toContain('@wideset/font');
    expect(out).not.toContain('font: kept yours');
    expect(read('src/main.tsx')).toContain("import '@/styles/wideset-font.css'");
  });

  it('imports a font file that is already there in a project set up for the first time', async () => {
    viteApp();
    await run(['init', '--registry', REGISTRY]);
    rmSync(join(dir, 'components.json'));
    write('src/main.tsx', read('src/main.tsx').replace("import '@/styles/wideset-font.css'\n", ''));
    const { shadcn, out } = await run(['init', '--registry', REGISTRY]);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(read('src/main.tsx').trimEnd().split('\n').at(-1)).toBe(
      "import '@/styles/wideset-font.css'",
    );
    expect(out).toContain('src/main.tsx: imports @/styles/wideset-font.css');
  });

  it('keeps the import of a font file that is already there', async () => {
    viteApp();
    await run(['init', '--registry', REGISTRY]);
    write('src/styles/wideset-font.css', 'body { font-family: Georgia; }\n');
    const { shadcn } = await run(['init']);
    expect(shadcn.flat()).not.toContain('@wideset/font');
    expect(read('src/styles/wideset-font.css')).toBe('body { font-family: Georgia; }\n');
    expect(read('src/main.tsx')).toContain("import '@/styles/wideset-font.css'");
  });

  it('changes nothing on a second run', async () => {
    viteApp();
    await run(['init', '--registry', REGISTRY]);
    const files = ['components.json', 'tsconfig.app.json', 'vite.config.ts', 'src/main.tsx'];
    const before = files.map(read);
    const { out } = await run(['init']);
    expect(files.map(read)).toEqual(before);
    expect(out).not.toMatch(/✔ (components|tsconfig|vite|src)/);
  });

  it('only registers the namespace in an existing shadcn project', async () => {
    write('package.json', JSON.stringify({ dependencies: { next: '16.0.0', tailwindcss: '4' } }));
    write('tsconfig.json', '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }');
    write('app/layout.tsx', 'import "./globals.css";\n');
    const shadcnConfig = { style: 'radix-nova', rsc: true, aliases: { ui: '@/components/ui' } };
    write('components.json', JSON.stringify(shadcnConfig));

    const { shadcn } = await run(['init', '--registry', REGISTRY]);
    expect(JSON.parse(read('components.json'))).toEqual({
      ...shadcnConfig,
      registries: { '@wideset': `${REGISTRY}/{name}.json` },
    });
    expect(shadcn[0]).toEqual(['add', '--yes', '--overwrite', '--silent', '@wideset/styles']);
    expect(read('app/layout.tsx')).toBe(
      'import "@/styles/wideset.css";\nimport "./globals.css";\n',
    );
  });

  it('--dry-run prints the plan and changes nothing', async () => {
    viteApp();
    const files = ['tsconfig.app.json', 'vite.config.ts', 'src/main.tsx'];
    const before = files.map(read);
    const { code, out, shadcn } = await run(['init', '--dry-run', '--registry', REGISTRY]);
    expect(code).toBe(0);
    expect(files.map(read)).toEqual(before);
    expect(() => read('components.json')).toThrow();
    expect(shadcn).toEqual([]);
    expect(out).toContain('would: components.json: created');
    expect(out).toContain('Dry run: nothing was changed.');
  });

  it('refuses a project without TypeScript', async () => {
    write('package.json', JSON.stringify({ devDependencies: { vite: '8' } }));
    const { code, err, shadcn } = await run(['init']);
    expect(code).toBe(1);
    expect(err).toMatch(/tsconfig/);
    expect(shadcn).toEqual([]);
  });
});

describe('wideset add', () => {
  beforeEach(() => {
    write('package.json', '{}');
    write(
      'components.json',
      JSON.stringify({ registries: { '@wideset': `${REGISTRY}/{name}.json` } }),
    );
  });

  it('warns on Tailwind v3 in a project that is already set up, and still adds', async () => {
    write('package.json', JSON.stringify({ devDependencies: { tailwindcss: '^3.4.0' } }));
    const { code, out, shadcn } = await run(['add', 'button']);
    expect(code).toBe(0);
    expect(out).toContain('! This project uses Tailwind CSS ^3.4.0');
    expect(out).toContain('Adding the files anyway.');
    expect(shadcn).toHaveLength(1);
  });

  it('passes namespaced addresses to shadcn add', async () => {
    const { code, shadcn } = await run(['add', 'button', '@wideset/select', 'block-calendar']);
    expect(code).toBe(0);
    expect(shadcn).toEqual([
      ['add', '--yes', '@wideset/button', '@wideset/select', '@wideset/block-calendar'],
    ]);
  });

  it('forwards --overwrite and expands --all to components only', async () => {
    const { shadcn } = await run(['add', '--all', '--overwrite']);
    expect(shadcn).toEqual([['add', '--yes', '--overwrite', '@wideset/button', '@wideset/select']]);
  });

  it('rejects unknown names with a suggestion and never calls shadcn', async () => {
    const { code, err, shadcn } = await run(['add', 'buton']);
    expect(code).toBe(1);
    expect(err).toContain('did you mean button?');
    expect(shadcn).toEqual([]);
  });

  it('runs init first in a project that was never set up', async () => {
    rmSync(join(dir, 'components.json'));
    viteApp();
    const { code, shadcn } = await run(['add', 'button', '--registry', REGISTRY]);
    expect(code).toBe(0);
    expect(JSON.parse(read('components.json')).registries['@wideset']).toBe(
      `${REGISTRY}/{name}.json`,
    );
    expect(shadcn).toEqual([
      ['add', '--yes', '--overwrite', '--silent', '@wideset/preflight', '@wideset/styles'],
      ['add', '--yes', '--silent', '@wideset/font'],
      ['add', '--yes', '@wideset/button'],
    ]);
  });
});

describe('wideset add and the stylesheet', () => {
  const CSS = 'src/styles/wideset.css';
  const BLOCKS_CSS = 'src/styles/wideset-blocks.css';
  const ui = 'components/ui/wideset';
  const url = (name: string) => `${REGISTRY}/${name}.json`;
  const stamped = (css: string) =>
    `/* wideset:sha256-${createHash('sha256').update(css).digest('hex')} Generated. */\n${css}`;

  const OLD = '.flex{}.tabs-old{}';
  const CURRENT = '.flex{}.tabs-new{}.alert-grid{}';
  const component = (name: string, content: string) => ({
    name,
    type: 'registry:ui',
    registryDependencies: [url('styles')],
    files: [{ target: `${ui}/${name}/${name}.tsx`, content }],
  });
  const ITEMS = [
    component('alert', '<div className="flex alert-grid" />'),
    {
      ...component('tabs', '<div className="tabs-new" />'),
      registryDependencies: [url('styles'), url('motion')],
    },
    {
      name: 'motion',
      type: 'registry:lib',
      files: [{ target: 'lib/wideset/motion.ts', content: "export const fade = 'fade-new';" }],
    },
    {
      name: 'block-home',
      type: 'registry:block',
      registryDependencies: [url('block-styles')],
      files: [{ target: 'blocks/wideset/home/index.tsx', content: '<main className="md:grid" />' }],
    },
    {
      name: 'styles',
      type: 'registry:item',
      files: [{ path: 'dist/styles.css', target: 'styles/wideset.css', content: stamped(CURRENT) }],
    },
    {
      name: 'block-styles',
      type: 'registry:item',
      registryDependencies: [url('styles')],
      files: [
        {
          path: 'src/styles/blocks.css',
          target: 'styles/wideset-blocks.css',
          content: stamped('.md\\:grid{}'),
        },
      ],
    },
    {
      name: 'preflight',
      type: 'registry:item',
      files: [{ target: 'styles/wideset-preflight.css', content: '*{}' }],
    },
    {
      name: 'font',
      type: 'registry:item',
      files: [{ target: 'styles/wideset-font.css', content: '' }],
    },
    {
      name: 'utils',
      type: 'registry:lib',
      files: [{ target: 'lib/wideset/utils.ts', content: '' }],
    },
  ];
  const itemNamed = (name: string) => ITEMS.find((item) => item.name === name)!;
  const registryFetch = (async (address: string) => {
    const name = address.slice(REGISTRY.length + 1).replace(/\.json$/, '');
    const body = name === 'registry' ? { items: ITEMS } : itemNamed(name);
    return { ok: Boolean(body), status: body ? 200 : 404, json: async () => body };
  }) as unknown as typeof fetch;

  async function add(
    argv: string[],
    { interactive = false, answer = 'n', cwd = dir, fetchImpl = registryFetch } = {},
  ) {
    const out: string[] = [];
    const calls: { args: string[]; keepFiles?: boolean }[] = [];
    const install = (project: string, name: string, overwrite: boolean) => {
      const item = itemNamed(name);
      const srcDir = existsSync(join(project, 'src')) ? 'src' : '.';
      for (const { target, content } of item.files) {
        const file = join(project, srcDir, target);
        if (existsSync(file) && !overwrite && answer !== 'y') continue;
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, content);
      }
      for (const dependency of 'registryDependencies' in item ? item.registryDependencies! : []) {
        install(project, dependency.slice(REGISTRY.length + 1).replace(/\.json$/, ''), overwrite);
      }
    };
    const code = await main(['add', ...argv], {
      cwd,
      env: {},
      log: (line: string) => out.push(line),
      error: (line: string) => out.push(line),
      runShadcn: async (
        args: string[],
        { cwd: project, keepFiles }: { cwd: string; keepFiles?: boolean },
      ) => {
        calls.push({ args, keepFiles });
        args
          .filter((arg) => arg.startsWith('@wideset/'))
          .forEach((arg) =>
            install(project, arg.slice('@wideset/'.length), args.includes('--overwrite')),
          );
      },
      fetchImpl,
      interactive,
    });
    return { code, out: out.join('\n'), calls };
  }

  beforeEach(() => {
    write('package.json', '{}');
    write('components.json', JSON.stringify({ registries: { '@wideset': url('{name}') } }));
    write('src/main.tsx', '');
  });

  it('updates a copy nobody edited, before it adds the component', async () => {
    write(CSS, stamped(OLD));
    const { code, out, calls } = await add(['alert']);
    expect(code).toBe(0);
    expect(calls.map(({ args }) => args)).toEqual([['add', '--yes', '@wideset/alert']]);
    expect(read(CSS)).toBe(stamped(CURRENT));
    expect(out).toContain(`✔ ${CSS}: updated`);
    expect(out).not.toContain('!');
  });

  it('updates a copy git checked out with Windows line endings', async () => {
    write(CSS, stamped(`${OLD}\n`).replace(/\n/g, '\r\n'));
    await add(['alert']);
    expect(read(CSS)).toBe(stamped(CURRENT));
  });

  it('keeps an edited copy and names the component that lacks classes, with the command', async () => {
    const edited = `${stamped(OLD)}.mine{}`;
    write(CSS, edited);
    const { code, out } = await add(['alert']);
    expect(code).toBe(0);
    expect(read(CSS)).toBe(edited);
    expect(out).toContain(`! ${CSS} is out of date: it lacks classes used by alert`);
    expect(out).toContain('npx wideset add styles --overwrite');
  });

  it('keeps a copy older than the stamp, since it cannot tell whether it was edited', async () => {
    write(CSS, OLD);
    const { out } = await add(['alert']);
    expect(read(CSS)).toBe(OLD);
    expect(out).toContain('npx wideset add styles --overwrite');
  });

  it('keeps an unedited copy when an installed component would lose classes', async () => {
    write(CSS, stamped(OLD));
    write(`src/${ui}/tabs/tabs.tsx`, '<div className="tabs-old" />');
    const { out } = await add(['alert']);
    expect(read(CSS)).toBe(stamped(OLD));
    expect(out).toContain('Update it together with tabs');
    expect(out).toContain('npx wideset add styles tabs --overwrite');
  });

  it('has nothing left to report after the command it suggests', async () => {
    write(CSS, stamped(OLD));
    write(`src/${ui}/tabs/tabs.tsx`, '<div className="tabs-old" />');
    await add(['alert']);
    const { out } = await add(['styles', 'tabs', '--overwrite']);
    expect(read(CSS)).toBe(stamped(CURRENT));
    expect(out).not.toMatch(/[!·]/);
  });

  it('names the components a replaced stylesheet no longer covers', async () => {
    write(CSS, stamped(OLD));
    write(`src/${ui}/tabs/tabs.tsx`, '<div className="tabs-old" />');
    const { out } = await add(['alert', '--overwrite']);
    expect(out).toContain('no longer has classes used by tabs');
    expect(out).toContain('npx wideset add tabs --overwrite');
  });

  it('does not warn about an edited copy that has every class', async () => {
    write(CSS, `${stamped(CURRENT)}.mine{}`);
    const { out } = await add(['alert']);
    expect(out).toContain(`· ${CSS}: differs from the registry's version`);
    expect(out).not.toContain('!');
  });

  it('prints the command for a stylesheet that only differs, with all it replaces', async () => {
    write(CSS, stamped(CURRENT));
    write(BLOCKS_CSS, `${stamped('.md\\:grid{}')}.mine{}`);
    const { out } = await add(['block-home']);
    expect(out).toContain(`· ${BLOCKS_CSS}: differs from the registry's version`);
    expect(out).toContain('replaces the files of block-styles, and of styles, which they use');
    expect(out).toContain('npx wideset add block-styles --overwrite');
  });

  it('adds the components that need the old stylesheet to that command', async () => {
    write(CSS, stamped('.flex{}.tabs-old{}.alert-grid{}'));
    write(`src/${ui}/tabs/tabs.tsx`, '<div className="tabs-old" />');
    const { out } = await add(['alert']);
    expect(out).toContain(`· ${CSS}`);
    expect(out).toContain('npx wideset add styles tabs --overwrite');
  });

  it('keeps a stylesheet when an installed component writes its class as an object key', async () => {
    write(CSS, stamped('.flex{}.hidden{}'));
    write(`src/${ui}/tabs/tabs.tsx`, 'cn({ hidden: !isOpen })');
    await add(['alert']);
    expect(read(CSS)).toBe(stamped('.flex{}.hidden{}'));
  });

  it('does not call a stylesheet it has just added yours', async () => {
    write('components.json', '{}');
    write('tsconfig.json', '{}');
    const { out } = await add(['alert', '--yes', '--registry', REGISTRY]);
    expect(out).toContain('stylesheets: added @wideset/preflight and @wideset/styles');
    expect(out).not.toContain('kept yours');
  });

  it('keeps edited stylesheets when it sets the project up first', async () => {
    const edited = `${stamped(OLD)}.mine{}`;
    write('components.json', '{}');
    write('tsconfig.json', '{}');
    write(CSS, edited);
    write('src/styles/wideset-preflight.css', '*{}.mine{}');
    const { code, out } = await add(['alert', '--yes', '--registry', REGISTRY]);
    expect(code).toBe(0);
    expect(read(CSS)).toBe(edited);
    expect(read('src/styles/wideset-preflight.css')).toBe('*{}.mine{}');
    expect(out).toContain('npx wideset add styles --overwrite');
  });

  it('names the directory when a Windows shell cannot take it as an argument', async () => {
    write(CSS, OLD);
    const { platform } = process;
    const cwd = join(dir, '..');
    const named = `${basename(dir)}/$x/..`;
    mkdirSync(join(dir, '$x'));
    Object.defineProperty(process, 'platform', { value: 'win32' });
    try {
      const { out } = await add(['alert', '--cwd', named], { cwd });
      expect(out).toContain(`Run it in ${named}`);
      expect(out).toMatch(/npx wideset add styles --overwrite$/m);
    } finally {
      Object.defineProperty(process, 'platform', { value: platform });
    }
  });

  it('leaves the stylesheet alone for an item that does not use it', async () => {
    write(CSS, stamped(OLD));
    const { out } = await add(['utils']);
    expect(read(CSS)).toBe(stamped(OLD));
    expect(out).not.toContain(CSS);
  });

  it('updates the block stylesheet for a block', async () => {
    write(CSS, stamped(CURRENT));
    write(BLOCKS_CSS, stamped('.old-block{}'));
    const { out } = await add(['block-home']);
    expect(read(BLOCKS_CSS)).toBe(itemNamed('block-styles').files[0].content);
    expect(out).not.toContain('!');
  });

  it('keeps an edited wideset.css when it updates the block stylesheet, which depends on it', async () => {
    const edited = `${stamped(CURRENT)}.mine{}`;
    write(CSS, edited);
    write(BLOCKS_CSS, stamped('.old-block{}'));
    await add(['block-home']);
    expect(read(BLOCKS_CSS)).toBe(itemNamed('block-styles').files[0].content);
    expect(read(CSS)).toBe(edited);
  });

  it('keeps an edit saved while it reads the registry', async () => {
    write(CSS, stamped('.old{}'));
    write(BLOCKS_CSS, stamped('.old-block{}'));
    const edited = `${stamped('.old{}')}.mine{}`;
    const fetchImpl = (async (address: string) => {
      if (address.endsWith('/block-styles.json')) write(CSS, edited);
      return registryFetch(address);
    }) as unknown as typeof fetch;
    await add(['block-home'], { fetchImpl });
    expect(read(CSS)).toBe(edited);
  });

  it('keeps the old stylesheet when shared code needs it', async () => {
    write(CSS, stamped('.flex{}.fade-old{}'));
    write('src/lib/wideset/motion.ts', "export const fade = 'fade-old';");
    const { out } = await add(['alert']);
    expect(read(CSS)).toBe(stamped('.flex{}.fade-old{}'));
    expect(out).toContain('npx wideset add styles motion --overwrite');
  });

  it('names the installed dependencies the printed command replaces too', async () => {
    write(CSS, stamped(OLD));
    write(`src/${ui}/tabs/tabs.tsx`, '<div className="tabs-old" />');
    write('src/lib/wideset/motion.ts', '');
    const { out } = await add(['alert']);
    expect(out).toContain('replaces the files of styles, tabs, and of motion, which they use');
  });

  it('prints a command that works from where this one ran', async () => {
    write(CSS, OLD);
    const relative = basename(dir);
    const cwd = join(dir, '..');
    const { out } = await add(['alert', '--cwd', relative], { cwd });
    expect(out).toContain(`npx wideset add styles --overwrite --cwd ${relative}`);
    const spaced = join(dir, 'my app');
    mkdirSync(spaced);
    for (const file of ['package.json', 'components.json']) {
      writeFileSync(join(spaced, file), read(file));
    }
    mkdirSync(join(spaced, 'styles'));
    writeFileSync(join(spaced, 'styles/wideset.css'), OLD);
    const { out: inSpaced } = await add(['tabs', '--cwd', 'my app']);
    expect(inSpaced).toContain(`--cwd ${shellArg('my app')}`);
    expect(existsSync(join(spaced, ui, 'tabs/tabs.tsx'))).toBe(true);
    expect(existsSync(join(dir, 'src', ui, 'tabs/tabs.tsx'))).toBe(false);
  });

  it("answers shadcn's questions itself unless a person is at the terminal", async () => {
    const keepFiles = async (argv: string[], interactive: boolean) =>
      (await add(argv, { interactive })).calls.at(-1)!.keepFiles;
    expect(await keepFiles(['alert'], false)).toBe(true);
    expect(await keepFiles(['alert'], true)).toBe(false);
    expect(await keepFiles(['alert', '--yes'], true)).toBe(true);
  });

  it('tells a person which file shadcn is about to ask about', async () => {
    write(CSS, `${stamped(OLD)}.mine{}`);
    const { out } = await add(['alert'], { interactive: true, answer: 'y' });
    expect(out).toContain(`shadcn will ask about styles.css: that is ${CSS}`);
    expect(out).not.toContain('!');
  });
});

describe('wideset add and shared files', () => {
  const url = (name: string) => `${REGISTRY}/${name}.json`;
  const ICONS = 'src/lib/wideset/icon.types.ts';
  const BUTTON = 'src/components/ui/wideset/button/Button.tsx';
  const oldIcons = 'export type IconProps = object;\n';
  const files = {
    'icon-types': [ICONS, 'export type IconProps = object;\nexport type IconSource = string;\n'],
    button: [BUTTON, "import type { IconProps } from '@/lib/wideset/icon.types';\n"],
    alert: ['src/components/ui/wideset/alert/Alert.tsx', "import { Button } from '../button';\n"],
    card: ['src/components/ui/wideset/card/Card.tsx', 'export const Card = null;\n'],
  };
  const uses: Record<string, string[]> = { button: ['icon-types'], alert: ['button'] };
  const ITEMS = Object.entries(files).map(([name, [path, content]]) => ({
    name,
    type: name === 'icon-types' ? 'registry:lib' : 'registry:ui',
    registryDependencies: (uses[name] ?? []).map(url),
    files: [{ target: path.replace('src/', ''), content }],
  }));
  const fetchImpl = (async (address: string) => {
    const name = address.slice(REGISTRY.length + 1).replace(/\.json$/, '');
    const body = name === 'registry' ? { items: ITEMS } : ITEMS.find((item) => item.name === name);
    return { ok: true, status: 200, json: async () => body };
  }) as unknown as typeof fetch;

  async function add(argv: string[]) {
    const out: string[] = [];
    const install = (name: string, overwrite: boolean) => {
      const [path, content] = files[name as keyof typeof files];
      if (overwrite || !existsSync(join(dir, path))) write(path, content);
      (uses[name] ?? []).forEach((dependency) => install(dependency, overwrite));
    };
    await main(['add', ...argv], {
      cwd: dir,
      env: {},
      log: (line: string) => out.push(line),
      error: (line: string) => out.push(line),
      runShadcn: async (args: string[]) =>
        args
          .filter((arg) => arg.startsWith('@wideset/'))
          .forEach((arg) => install(arg.slice('@wideset/'.length), args.includes('--overwrite'))),
      fetchImpl,
      interactive: false,
    });
    return out.join('\n');
  }

  beforeEach(() => {
    write('package.json', '{}');
    write('components.json', JSON.stringify({ registries: { '@wideset': url('{name}') } }));
    write('src/main.tsx', '');
  });

  it('names the kept file a new component uses, with the command that updates it', async () => {
    write(ICONS, oldIcons);
    const out = await add(['button']);
    expect(read(ICONS)).toBe(oldIcons);
    expect(out).toContain(`the project may not compile:\n\n    ${ICONS}`);
    expect(out).toContain('npx wideset add icon-types --overwrite');
  });

  it('has nothing left to report after the command it suggests', async () => {
    write(ICONS, oldIcons);
    await add(['button']);
    expect(await add(['icon-types', '--overwrite'])).not.toContain('!');
    expect(read(ICONS)).toBe(files['icon-types'][1]);
  });

  it('leaves out files that only kept files use', async () => {
    write(ICONS, oldIcons);
    write(BUTTON, files.button[1]);
    expect(await add(['alert'])).not.toContain('!');
  });

  it('says nothing when the kept files are current or the component does not use them', async () => {
    write(ICONS, files['icon-types'][1]);
    expect(await add(['button'])).not.toContain('!');
    write(ICONS, oldIcons);
    expect(await add(['card'])).not.toContain('!');
  });

  it('says nothing when it added no file', async () => {
    write(ICONS, oldIcons);
    write(BUTTON, `${files.button[1]}// mine\n`);
    expect(await add(['button'])).not.toContain('!');
  });

  it('ignores the import alias and the formatting of the project', () => {
    const registry =
      "import { cn } from '@/lib/wideset/utils';\n\nexport const a = (b) => cn(b);\n";
    expect(
      isSameCode(registry, 'import { cn } from "~/lib/wideset/utils"\nexport const a = b => cn(b)'),
    ).toBe(true);
    expect(isSameCode(registry, registry.replace('cn(b)', 'cn(b, 1)'))).toBe(false);
  });

  it.each([
    ["export type { Icon, Source } from './a';", "export type { IconSource } from './a';"],
    ['const a = (b + c) * d;', 'const a = b + c * d;'],
    ['if (a) return; run();', 'if (a) return run();'],
    ['if (a) return\nrun()', 'if (a) return run()'],
    ['const b = a; [1].map(run);', 'const b = a[1].map(run);'],
    ['const b = a; (c)();', 'const b = a(c)();'],
    ['while (a); run();', 'while (a) run();'],
    ['for (a;;) run();', 'for (;a;) run();'],
    ['for (;;a) run();', 'for (a;;) run();'],
    ['const a = /[//]/; export const b = 1;', 'const a = /[//]/; export const c = 1;'],
    ['const a = /[ // ]/; export const b = 1;', 'const a = /[ // ]/; export const c = 1;'],
    ['const a = `return\nready`;', 'const a = `return;\nready`;'],
    ['const a = `${b ? `x  y` : c}`;', 'const a = `${b ? `x y` : c}`;'],
    ['const a = `\\${b  c}`;', 'const a = `\\${b c}`;'],
    ["const a = `${'b  }'}`;", "const a = `${'b }'}`;"],
    ['const a = `${`b  }`}`;', 'const a = `${`b }`}`;'],
    ["const a = 'p-ws-2 flex';", "const a = 'p-ws-2flex';"],
    ["const a = 'x, y';", "const a = 'x y';"],
    ["const a = 'mine/wideset/b';", "const a = 'yours/wideset/b';"],
  ])('tells %s from %s', (a, b) => {
    expect(isSameCode(a, b)).toBe(false);
  });

  it('ignores comments and the parentheses and commas a formatter adds', () => {
    const wide = "// A\nconst A = (p: 'a' | 'b') => <B c={p} d />;";
    const narrow = "const A = (\n  p:\n    | 'a'\n    | 'b',\n) => (\n  <B c={p} d />\n)";
    expect(isSameCode(wide, narrow)).toBe(true);
  });

  it('ignores the formatting of code inside a template', () => {
    expect(isSameCode("`a ${b ? 'c' : d}`", '`a ${\n  b ? "c" : d\n}`')).toBe(true);
  });

  it('ignores the semicolons a formatter leaves out', () => {
    const semicolons = 'if (a) return;\n(b)();\n[1].map(run);\nif (b) { return; }\n(c)();\n';
    const none = 'if (a) return\n;(b)()\n;[1].map(run)\nif (b) {\n  return\n}\n;(c)()\n';
    expect(isSameCode(semicolons, none)).toBe(true);
  });
});

describe('shellArg', () => {
  const paths = [
    'apps/web',
    'my app',
    'apps\\\\web',
    "it's",
    'a"b',
    '$HOME',
    '`id`',
    '~/app',
    'a!b',
  ];

  it.skipIf(process.platform === 'win32')('reaches the program unchanged through a shell', () => {
    for (const path of paths) {
      const printed = execFileSync('sh', ['-c', `printf %s ${shellArg(path)}`], {
        encoding: 'utf8',
      });
      expect(printed).toBe(path);
    }
  });

  it('uses forward slashes on Windows, where a last backslash would escape the quote', () => {
    expect(shellArg('apps\\web', 'win32')).toBe('apps/web');
    expect(shellArg('apps\\my web\\', 'win32')).toBe('"apps/my web/"');
    expect(shellArg('C:\\', 'win32')).toBe('C:/');
  });

  it('gives up on a Windows path that cmd or PowerShell would expand even in quotes', () => {
    for (const path of ['%TEMP%', 'my $app', 'a`b']) expect(shellArg(path, 'win32')).toBeNull();
  });
});

describe('stylesheet checks', () => {
  it('recognises a file by the hash in its first line only while the rest is unchanged', () => {
    const css = '.a{}';
    const hash = createHash('sha256').update(css).digest('hex');
    expect(isUntouched(`/* wideset:sha256-${hash} Generated. */\n${css}`)).toBe(true);
    expect(isUntouched(`/* wideset:sha256-${hash} Generated. */\n${css}.b{}`)).toBe(false);
    expect(isUntouched(css)).toBe(false);
  });

  it('counts a single word as a class only where classes are written', () => {
    const losing = (source: string) =>
      itemsLosingClasses(
        [{ name: 'card', sources: [source] }],
        '.flex{}.gap-ws-2{}.container{}.filter{}',
        '.gap-ws-2{}',
      );
    expect(losing('<div className="flex" />')).toEqual(['card']);
    expect(losing("cn('flex', className)")).toEqual(['card']);
    expect(losing("cva('flex')")).toEqual(['card']);
    expect(losing("const base = 'gap-ws-2 flex';")).toEqual(['card']);
    expect(losing("cn(className, isOpen && 'flex')")).toEqual(['card']);
    expect(losing("cn(className, 'flex')")).toEqual(['card']);
    expect(losing("cn(isOpen ? 'flex' : 'gap-ws-2')")).toEqual(['card']);
    expect(losing("<div className={isOpen ? 'gap-ws-2' : 'flex'} />")).toEqual(['card']);
    expect(losing("<table role={isGrid ? 'flex' : undefined} />")).toEqual([]);
    expect(losing("cn(layout === 'flex' && 'gap-ws-2')")).toEqual([]);
    expect(losing("cn(isOpen // Figma's flex row\n ? 'p-ws-2' : 'p-ws-4')")).toEqual([]);
    expect(losing("cn(cardVariants({ layout: 'flex' }))")).toEqual([]);
    expect(losing("type Props = Omit<PortalProps, 'container'>;")).toEqual([]);
    expect(losing("const label = 'Clear filter';")).toEqual([]);
    expect(losing('const flex = 1;')).toEqual([]);
    expect(losing('<div title="Read // notes" className="flex" />')).toEqual(['card']);
    expect(losing("const all = 'src/**/*.ts'; cn('flex'); const rest = '**/*';")).toEqual(['card']);
    expect(losing("const slash = /[//]/; cn('flex');")).toEqual(['card']);
    expect(losing("const slash = /[ // ]/; cn('flex');")).toEqual(['card']);
    expect(losing('<p>Read // notes <span className="flex" /></p>')).toEqual(['card']);
    expect(losing('<p>\n  // notes <span className="flex" />\n</p>')).toEqual(['card']);
    expect(losing('// a flex row\nconst a = 1;')).toEqual([]);
    expect(losing("cn(\n  // See 'row')\n  'flex'\n)")).toEqual(['card']);
    expect(losing("cn(\n  'grid', // See 'row')\n  'flex'\n)")).toEqual(['card']);
    expect(losing('<p>src/* <b className="flex" /> lib/*</p>; /* end */')).toEqual(['card']);
    expect(losing('cn(`${isOpen ? `flex` : `grid`}`)')).toEqual(['card']);
    expect(losing("<p>Don't</p> // Figma's flex row")).toEqual([]);
    expect(losing("/**\n * @example cn('flex')\n */\n{/* cn('flex') */}")).toEqual([]);
  });

  it('counts the keys of an object in cn, but not the options of a call inside it', () => {
    const losing = (source: string) =>
      itemsLosingClasses([{ name: 'card', sources: [source] }], '.flex{}.hidden{}', '');
    expect(losing('cn({ hidden: !isOpen })')).toEqual(['card']);
    expect(losing("clsx('p-ws-2', { grid: isGrid, flex: isRow })")).toEqual(['card']);
    expect(losing('cn(isOpen && { flex })')).toEqual(['card']);
    expect(losing('cn(cardVariants({ hidden: true }), className)')).toEqual([]);
    expect(losing('cn({ grid: isOpen ? flex : hidden })')).toEqual([]);
    expect(losing('const state = { hidden: true };')).toEqual([]);
  });

  it('counts a lone word in a variant map, but not the name of a variant', () => {
    const losing = (source: string) =>
      itemsLosingClasses([{ name: 'tabs', sources: [source] }], '.hidden{}.border{}', '');
    const map = (entry: string, rest = '') =>
      `cva('p-ws-2', { variants: { preset: { ${entry} } }, ${rest} })`;
    expect(losing(map("pills: 'hidden'"))).toEqual(['tabs']);
    expect(losing(map("border: 'border'"))).toEqual(['tabs']);
    expect(losing(map("border: ''", "defaultVariants: { preset: 'border' }"))).toEqual([]);
    expect(
      losing(map("border: ''", "compoundVariants: [{ preset: 'border', class: 'p-ws-4' }]")),
    ).toEqual([]);
    expect(losing("export const tabsClassNames = { chevron: 'hidden' };")).toEqual(['tabs']);
    expect(losing("cva('p-ws-2'); const data = { type: 'hidden' };")).toEqual([]);
    expect(
      losing(map("border: ''", "compoundVariants: [{ preset: ['border'], class: 'p-ws-4' }]")),
    ).toEqual([]);
  });

  it('finds escaped class names, and skips words in comments, slots and code', () => {
    const losing = (source: string) =>
      itemsLosingClasses(
        [{ name: 'card', sources: [source] }],
        '.hover\\:p-ws-4:hover{}.list-item{}.table{}',
        '',
      );
    expect(losing(`cn('hover:p-ws-4')`)).toEqual(['card']);
    expect(losing('/** Adds hover:p-ws-4 on demand. */')).toEqual([]);
    expect(losing('<li data-slot="list-item" />')).toEqual([]);
    expect(losing('const table = true;')).toEqual([]);
    expect(losing("const classGroups = { 'list-item': [isWs] };")).toEqual([]);
  });
});

describe('wideset list', () => {
  it('lists components and blocks in separate groups', async () => {
    const { code, out } = await run(['list', '--registry', REGISTRY]);
    expect(code).toBe(0);
    expect(out).toMatch(/button\s+Buttons trigger actions\./);
    expect(out).toMatch(/1 blocks .*\n\n {2}block-calendar\s+A month calendar\./);
    expect(out).not.toMatch(/^\s+(styles|block-styles)/m);
  });
});

describe('pointers to AGENTS.wideset.md', () => {
  it('appends the AGENTS.md pointer once and keeps what is there', () => {
    const first = addAgentsPointer('# My rules\n');
    expect(first.text).toBe('# My rules\n\nSee AGENTS.wideset.md for Wideset rules.\n');
    expect(addAgentsPointer(first.text)).toEqual({ text: first.text, changed: false });
    expect(addAgentsPointer('').text).toBe('See AGENTS.wideset.md for Wideset rules.\n');
    expect(addAgentsPointer('no newline').text).toBe(
      'no newline\n\nSee AGENTS.wideset.md for Wideset rules.\n',
    );
  });

  it('appends the CLAUDE.md import once', () => {
    const first = addClaudeImport('@AGENTS.md\n');
    expect(first.text).toBe('@AGENTS.md\n\n@AGENTS.wideset.md\n');
    expect(addClaudeImport(first.text).changed).toBe(false);
  });
});

describe('wideset skills', () => {
  const SKILLS = `${REGISTRY}/skills.json`;
  const SKILLS_CLAUDE = `${REGISTRY}/skills-claude.json`;
  beforeEach(() => write('package.json', '{}'));

  it('adds the skills by URL, with no components.json, and points AGENTS.md at the rules', async () => {
    const { code, shadcn } = await run(['skills', '--registry', REGISTRY]);
    expect(code).toBe(0);
    expect(shadcn).toEqual([['add', '--yes', '--overwrite', '--silent', SKILLS]]);
    expect(read('AGENTS.md')).toBe('See AGENTS.wideset.md for Wideset rules.\n');
    expect(() => read('components.json')).toThrow();
    expect(() => read('CLAUDE.md')).toThrow();
  });

  it('uses the registry components.json names', async () => {
    write(
      'components.json',
      JSON.stringify({ registries: { '@wideset': `${REGISTRY}/{name}.json` } }),
    );
    const { shadcn } = await run(['skills']);
    expect(shadcn[0]).toContain(SKILLS);
  });

  it('changes nothing the second time and keeps an existing AGENTS.md', async () => {
    write('AGENTS.md', '# Team rules\n');
    await run(['skills', '--registry', REGISTRY]);
    const once = read('AGENTS.md');
    expect(once).toContain('# Team rules');
    await run(['skills', '--registry', REGISTRY]);
    expect(read('AGENTS.md')).toBe(once);
  });

  it('adds the Claude item and import when the project has a CLAUDE.md', async () => {
    write('CLAUDE.md', '# Notes\n');
    const { shadcn } = await run(['skills', '--registry', REGISTRY]);
    expect(shadcn[0]).toEqual(expect.arrayContaining([SKILLS, SKILLS_CLAUDE]));
    expect(read('CLAUDE.md')).toBe('# Notes\n\n@AGENTS.wideset.md\n');
    await run(['skills', '--registry', REGISTRY]);
    expect(read('CLAUDE.md')).toBe('# Notes\n\n@AGENTS.wideset.md\n');
  });

  it('adds the Claude item for a .claude folder or --claude, without creating CLAUDE.md', async () => {
    const flagged = await run(['skills', '--claude', '--registry', REGISTRY]);
    expect(flagged.shadcn[0]).toContain(SKILLS_CLAUDE);
    expect(() => read('CLAUDE.md')).toThrow();

    rmSync(join(dir, 'AGENTS.md'));
    write('.claude/settings.json', '{}');
    const detected = await run(['skills', '--registry', REGISTRY]);
    expect(detected.shadcn[0]).toContain(SKILLS_CLAUDE);
    expect(detected.out).toContain('add `@AGENTS.wideset.md`');
  });

  it('touches nothing in a dry run', async () => {
    const { shadcn, out } = await run(['skills', '--dry-run', '--registry', REGISTRY]);
    expect(shadcn).toEqual([]);
    expect(out).toContain('Dry run');
    expect(() => read('AGENTS.md')).toThrow();
  });

  it('fails clearly outside a project', async () => {
    rmSync(join(dir, 'package.json'));
    const { code, err, shadcn } = await run(['skills', '--registry', REGISTRY]);
    expect(code).toBe(1);
    expect(err).toContain('No package.json');
    expect(shadcn).toEqual([]);
  });

  it('keeps the skills items out of list and add --all', async () => {
    expect((await run(['list', '--registry', REGISTRY])).out).not.toMatch(/skills/);
    write(
      'components.json',
      JSON.stringify({ registries: { '@wideset': `${REGISTRY}/{name}.json` } }),
    );
    const { shadcn } = await run(['add', '--all']);
    expect(shadcn[0].join(' ')).not.toContain('skills');
  });
});

describe('wideset info', () => {
  const info = async () => JSON.parse((await run(['info', '--json'])).out);

  it('reports a project using the npm package', async () => {
    write(
      'package.json',
      JSON.stringify({
        dependencies: { '@wideset/react': '^1.3.0' },
        devDependencies: { vite: '^8.0.0', tailwindcss: '^4.1.0' },
      }),
    );
    expect(await info()).toMatchObject({
      mode: 'npm',
      version: '^1.3.0',
      import: '@wideset/react',
      framework: 'vite',
      tailwind: { v4: true },
      skills: { installed: false },
    });
  });

  it('prefers the installed version to the range', async () => {
    write('package.json', JSON.stringify({ dependencies: { '@wideset/react': '^1.3.0' } }));
    write('node_modules/@wideset/react/package.json', JSON.stringify({ version: '1.3.7' }));
    expect((await info()).version).toBe('1.3.7');
  });

  it('reports a scaffolded project, its registry and aliases', async () => {
    write('package.json', JSON.stringify({ devDependencies: { next: '16.0.0' } }));
    write(
      'components.json',
      JSON.stringify({
        aliases: { ui: '@/components/ui' },
        registries: { '@wideset': `${REGISTRY}/{name}.json` },
      }),
    );
    write('components/ui/wideset/button/Button.tsx', '');
    expect(await info()).toMatchObject({
      mode: 'registry',
      version: null,
      import: '@/components/ui/wideset/<folder>/<Name>',
      registry: `${REGISTRY}/{name}.json`,
      aliases: { ui: '@/components/ui' },
      framework: 'next',
      tailwind: { version: null, v4: false },
    });
  });

  it('reports the installed skills and the version they describe', async () => {
    write('package.json', '{}');
    write('.agents/skills/wideset-setup/SKILL.md', "metadata:\n  wideset-version: '1.3.0'\n");
    write('.claude/skills/wideset-setup/SKILL.md', "metadata:\n  wideset-version: '1.3.0'\n");
    expect((await info()).skills).toEqual({
      installed: true,
      version: '1.3.0',
      paths: ['.agents/skills', '.claude/skills'],
    });
  });

  it('reports none in a project without Wideset, and with no project at all', async () => {
    write('package.json', '{}');
    expect(await info()).toMatchObject({ mode: 'none', version: null, import: null });
    rmSync(join(dir, 'package.json'));
    expect(await info()).toMatchObject({ mode: 'none', framework: null });
  });

  it('prints a readable summary without --json', async () => {
    write('package.json', JSON.stringify({ dependencies: { '@wideset/react': '^1.3.0' } }));
    const { code, out } = await run(['info']);
    expect(code).toBe(0);
    expect(out).toMatch(/^mode\s+npm \(\^1\.3\.0\)/m);
  });
});

describe('arguments', () => {
  it('prints help without a command and fails on unknown ones', async () => {
    expect((await run([])).code).toBe(1);
    expect((await run(['--help'])).out).toContain('npx wideset init');
    const unknown = await run(['deploy']);
    expect(unknown.code).toBe(1);
    expect(unknown.err).toContain('Unknown command "deploy"');
  });
});

describe('shadcn arguments', () => {
  it('accepts flags, item names and namespaced addresses', () => {
    expect(() =>
      assertSafeArgs(['add', '--yes', '--overwrite', '@wideset/icon-button', 'date-picker']),
    ).not.toThrow();
  });

  it('rejects names a Windows shell could interpret', () => {
    for (const name of ['@wideset/a&calc', 'x|y', 'a b', '"quoted"', 'a^b', '%PATH%']) {
      expect(() => assertSafeArgs(['add', name])).toThrow(/unexpected characters/);
    }
  });
});

describe('package', () => {
  const manifest = (path: string) => JSON.parse(readFileSync(resolve(__dirname, path), 'utf8'));

  it('runs an exact shadcn version, the one the registry smoke tests pin', () => {
    expect(SHADCN_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(SHADCN_VERSION).toBe(
      manifest('../../design-system/package.json').devDependencies.shadcn,
    );
  });

  it('ships the CLI as the wideset command, with no runtime dependencies', () => {
    const pkg = manifest('../package.json');
    expect(pkg.name).toBe('wideset');
    expect(pkg.bin).toEqual({ wideset: './src/wideset.mjs' });
    expect(pkg.files).toContain('src');
    expect(pkg.dependencies).toBeUndefined();
  });
});
