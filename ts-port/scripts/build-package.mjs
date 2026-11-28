// Builds the published package: a bundled ESM entry and a self-contained IIFE that sets
// self.selfTs. The core Self modules are embedded, so there are no runtime assets to copy.
import { build } from "esbuild";
import { readFile, rm, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const entry = resolve(root, "src/index.ts");
const dist = resolve(root, "dist");

// The demo builds into demo-dist, but an older Vite build may have left page assets here.
await rm(dist, { recursive: true, force: true });

const rawPlugin = {
  name: "self-raw",
  setup(context) {
    context.onResolve({ filter: /\?raw$/ }, (args) => ({
      path: resolve(args.resolveDir, args.path.slice(0, -4)),
      namespace: "self-raw",
    }));
    context.onLoad({ filter: /.*/, namespace: "self-raw" }, async (args) => ({
      contents: await readFile(args.path, "utf8"),
      loader: "text",
    }));
  },
};

const shared = {
  entryPoints: [entry],
  bundle: true,
  platform: "browser",
  target: "es2022",
  plugins: [rawPlugin],
  legalComments: "none",
  logLevel: "info",
};

await build({
  ...shared,
  format: "esm",
  outfile: resolve(dist, "self.js"),
  minify: false,
  banner: {
    js: `/*! @live-codes/self - MIT. Self interpreter in TypeScript. */`,
  },
});

await build({
  ...shared,
  format: "iife",
  globalName: "selfTs",
  outfile: resolve(dist, "self.global.js"),
  minify: true,
  banner: {
    js: `/*! @live-codes/self - MIT. IIFE build, sets self.selfTs.
 *  importScripts('self.global.js') then self.selfTs.createInterpreter().
 *  Self core modules and the interpreter are embedded; no assets are fetched at run time. */`,
  },
});

for (const file of ["self.js", "self.global.js"]) {
  const path = resolve(dist, file);
  console.log(`${file}  ${((await stat(path)).size / 1024).toFixed(1)} KB`);
}
