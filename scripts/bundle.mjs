// Bundle the vendored Python interpreter into one JSON file the page can fetch.
// A browser cannot list a directory, and a single bundle avoids a hundred
// requests (and works on any static host).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

const SELF_DIR = fileURLToPath(new URL('../vendor/self/', import.meta.url));
const OUT = join(SELF_DIR, 'bundle.json');

const SKIP_DIRS = new Set(['__pycache__', '.git']);
const SKIP_FILES = new Set(['bundle.json']);

async function walk(dir) {
	const entries = await readdir(dir, { withFileTypes: true });
	const files = [];
	for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) {
			if (!SKIP_DIRS.has(entry.name)) files.push(...(await walk(full)));
		} else if (entry.isFile() && !SKIP_FILES.has(entry.name) && !entry.name.endsWith('.pyc')) {
			files.push(full);
		}
	}
	return files;
}

const files = {};
for (const full of await walk(SELF_DIR)) {
	const path = relative(SELF_DIR, full).split(sep).join('/');
	files[path] = await readFile(full, 'utf8');
}

await writeFile(OUT, JSON.stringify({ files }));
const bytes = (await readFile(OUT)).length;
console.log(`wrote ${relative(process.cwd(), OUT)} (${Object.keys(files).length} files, ${(bytes / 1024).toFixed(0)} KB)`);
