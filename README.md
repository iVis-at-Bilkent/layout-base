layout-base
================================================================================

## Description

This repository implements a basic layout model and some utilities for Cytoscape.js layout extensions. 

## Usage instructions

Add `layout-base` as a dependecy to your layout extension.

`require()` in the extension to reach functionality:

 * `var Integer = require(layout-base).Integer`,
 * `var Layout = require(layout-base).Layout`,
 * `...`

The package also ships an ES module build, `layout-base.mjs`, referenced by the `module` field of `package.json`. Bundlers that honour that field (webpack, Vite, Rollup with `@rollup/plugin-node-resolve`, and esbuild for browser targets as long as nothing in the bundle loads the package with `require()`) use it. It has a default export and a named export for each member:

 * `import { Integer, Layout } from 'layout-base'`

Node and anything else that reads `main` (including esbuild once anything in the bundle loads the package with `require()`, as cose-base does) keep getting the UMD build, `layout-base.js`.
 
 For a usage example, see [cose-base](https://github.com/iVis-at-Bilkent/cose-base) or [avsdf-base](https://github.com/iVis-at-Bilkent/avsdf-base).
 
 ![](https://github.com/iVis-at-Bilkent/layout-base/blob/unstable/layout-schema.png)
