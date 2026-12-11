// Builds layout-base.mjs, the ES module build that bundlers pick through the
// "module" field of package.json. webpack.config.js builds the UMD build,
// layout-base.js.
//
// Rollup rather than webpack: a webpack-built ES module carries webpack's own
// top-level __webpack_require__ runtime, which breaks webpack 4 consumers.
import { createRequire } from 'node:module';
import { dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import commonjs from '@rollup/plugin-commonjs';
import { babel } from '@rollup/plugin-babel';

const require = createRequire(import.meta.url);
const indexPath = fileURLToPath(new URL('./index.js', import.meta.url));
const packageDir = dirname(indexPath);
const ENTRY = '\0layout-base-esm-entry';

// index.js is CommonJS and assigns its members to a function at run time, so
// built on its own it gives the module build only a default export. Generate
// an entry that also re-exports every member of index.js by name, so both
// `import { LGraph } from 'layout-base'` and `require('layout-base').LGraph`
// keep working when a bundler resolves layout-base.mjs.
function esmEntry() {
  return {
    name: 'esm-entry',
    resolveId(id) {
      return id === ENTRY ? ENTRY : null;
    },
    load(id) {
      if (id !== ENTRY) return null;
      // Drop the cached copies, so that rollup -w sees members added since.
      for (const cached of Object.keys(require.cache)) {
        if (cached.startsWith(packageDir + sep) && !cached.includes('node_modules')) {
          delete require.cache[cached];
        }
      }
      const names = Object.keys(require(indexPath));
      return [
        `import layoutBase from ${JSON.stringify(indexPath)};`,
        'export default layoutBase;',
        ...names.map((name) => `export var ${name} = layoutBase.${name};`),
      ].join('\n');
    },
  };
}

// @rollup/plugin-commonjs names the wrapper of index.js after the folder it
// sits in, so build from a checkout named layout-base to reproduce the committed
// layout-base.mjs byte for byte. Another folder name only renames that wrapper.
export default {
  input: ENTRY,
  output: {
    file: 'layout-base.mjs',
    format: 'es',
    generatedCode: 'es5',
  },
  onwarn(warning, warn) {
    // LGraph and LGraphManager require each other. @rollup/plugin-commonjs
    // keeps its default strictRequires: true, so the cycle resolves in the
    // same order as under CommonJS.
    if (
      warning.code === 'CIRCULAR_DEPENDENCY' &&
      warning.ids.length === 3 &&
      warning.ids.some((id) => id.endsWith('LGraph.js')) &&
      warning.ids.some((id) => id.endsWith('LGraphManager.js'))
    ) {
      return;
    }
    warn(warning);
  },
  plugins: [esmEntry(), commonjs(), babel({ babelHelpers: 'bundled' })],
};
