// Static server for the demo. There is no execution backend: the page loads
// Pyodide from a CDN and runs the Self interpreter entirely in the tab. This
// exists only because a page cannot fetch files off disk.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('./', import.meta.url));
const PORT = Number(process.env.PORT ?? 4180);

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.wasm': 'application/wasm',
	'.py': 'text/x-python; charset=utf-8',
	'.md': 'text/markdown; charset=utf-8',
	'.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (request, response) => {
	const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
	const target = resolve(ROOT, `.${normalize(path === '/' ? '/index.html' : path)}`);

	if (!target.startsWith(ROOT)) {
		response.writeHead(403).end('forbidden');
		return;
	}

	try {
		const info = await stat(target);
		if (!info.isFile()) throw new Error('not a file');
		response.writeHead(200, {
			'content-type': TYPES[extname(target)] ?? 'application/octet-stream',
			'content-length': info.size,
			'cache-control': 'no-store',
		});
		createReadStream(target).pipe(response);
	} catch {
		response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end(`not found: ${path}`);
	}
});

server.listen(PORT, () => {
	console.log(`serving ${ROOT}`);
	console.log(`  http://localhost:${PORT}`);
});
