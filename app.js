(function () {
	'use strict';

	var PYODIDE_VERSION = 'v0.27.8';
	var PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/' + PYODIDE_VERSION + '/full/';
	var PYODIDE_SCRIPT = PYODIDE_BASE + 'pyodide.js';

	var codeEl = document.getElementById('code');
	var outEl = document.getElementById('out');
	var runEl = document.getElementById('run');
	var examplesEl = document.getElementById('examples');
	var statusEl = document.getElementById('status');

	var EXAMPLES = [
		{
			name: 'Hello, Self',
			code: "'Hello from Self!' printLine.",
		},
		{
			name: 'Arithmetic (left to right)',
			code: '1 + 2 * 3.\n(2 + 3) * 4.',
		},
		{
			name: 'Objects and methods',
			code: '(| x <- 2. y <- 3. sum = (| | x + y) |) sum.',
		},
		{
			name: 'Blocks and iteration',
			code: '1 to: 5 Do: [|:i| i printLine].',
		},
		{
			name: 'FizzBuzz',
			code: [
				"1 to: 15 Do: [|:n|",
				"  (n % 15 = 0) ifTrue: ['FizzBuzz' printLine] False: [",
				"    (n % 3 = 0) ifTrue: ['Fizz' printLine] False: [",
				"      (n % 5 = 0) ifTrue: ['Buzz' printLine] False: [n printLine]]].",
				"].",
			].join('\n'),
		},
		{
			name: 'Recursion',
			code: '(| factorial: n = (| | n <= 1 ifTrue: [1] False: [n * (factorial: n - 1)]) |) factorial: 10.',
		},
	];

	var pyodide = null;
	var ready = false;
	var busy = false;

	function setStatus(text, kind) {
		statusEl.textContent = text;
		statusEl.className = kind || '';
	}

	function setBusy(value) {
		busy = value;
		runEl.disabled = value || !ready;
		examplesEl.disabled = value || !ready;
	}

	function appendLine(text, className) {
		if (!text) return;
		if (outEl.textContent && !outEl.textContent.endsWith('\n')) {
			outEl.appendChild(document.createTextNode('\n'));
		}
		var node = document.createElement('span');
		if (className) node.className = className;
		node.textContent = text;
		outEl.appendChild(node);
	}

	function showResult(answer) {
		outEl.textContent = '';
		outEl.classList.remove('placeholder');
		var wrote = false;
		if (answer.output) {
			appendLine(answer.output, '');
			wrote = true;
		}
		if (answer.error) {
			appendLine(answer.error, 'err');
			wrote = true;
		}
		if (answer.result) {
			appendLine('=> ' + answer.result + '\n', 'result');
			wrote = true;
		}
		if (!wrote) {
			outEl.classList.add('placeholder');
			outEl.textContent = 'the program printed nothing and returned no value';
		}
	}

	function showFailure(message) {
		outEl.textContent = '';
		outEl.classList.remove('placeholder');
		appendLine(message, 'err');
	}

	function writeBundle(bundle) {
		var files = bundle.files || {};
		Object.keys(files).forEach(function (path) {
			var full = '/self/' + path;
			var slash = full.lastIndexOf('/');
			if (slash > 0) pyodide.FS.mkdirTree(full.slice(0, slash));
			pyodide.FS.writeFile(full, files[path], { encoding: 'utf8' });
		});
		return Object.keys(files).length;
	}

	async function boot() {
		if (typeof loadPyodide !== 'function') {
			setStatus('runtime unavailable', 'err');
			showFailure('Could not load Pyodide from ' + PYODIDE_SCRIPT + '. Check the network connection, then reload.');
			return;
		}

		try {
			setStatus('loading runtime\u2026');
			pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });

			setStatus('loading interpreter\u2026');
			var response = await fetch('vendor/self/bundle.json');
			if (!response.ok) throw new Error('bundle fetch failed: ' + response.status);
			var bundle = await response.json();
			var count = writeBundle(bundle);

			setStatus('booting Self world\u2026');
			// Let the status text paint before the synchronous bootstrap.
			await new Promise(function (resolve) { setTimeout(resolve, 30); });
			pyodide.runPython(
				"import sys\n" +
				"sys.path.insert(0, '/self')\n" +
				"import playground\n" +
				"playground.initialize()\n" +
				"None"
			);

			ready = true;
			setBusy(false);
			setStatus('ready \u00b7 ' + count + ' files');
			outEl.classList.add('placeholder');
			outEl.textContent = 'Press Run (or Ctrl/Cmd + Enter).';
		} catch (error) {
			ready = false;
			setBusy(true);
			setStatus('startup failed', 'err');
			showFailure(String((error && error.message) || error));
		}
	}

	function run() {
		if (!ready || busy) return;
		var source = codeEl.value;
		if (source.trim() === '') return;

		setBusy(true);
		setStatus('running\u2026');
		// Paint the busy state before the main thread is occupied.
		setTimeout(function () {
			var started = performance.now();
			try {
				pyodide.globals.set('__self_source', source);
				var raw = pyodide.runPython("import playground\nplayground.run(__self_source)");
				var answer = JSON.parse(String(raw));
				var elapsed = performance.now() - started;
				showResult(answer);
				setStatus(answer.error ? 'error \u00b7 ' + elapsed.toFixed(0) + ' ms' : 'ok \u00b7 ' + elapsed.toFixed(0) + ' ms', answer.error ? 'err' : 'ok');
			} catch (error) {
				showFailure(String((error && error.message) || error));
				setStatus('error', 'err');
			} finally {
				setBusy(false);
			}
		}, 20);
	}

	function loadExample(index) {
		var example = EXAMPLES[index];
		if (!example) return;
		codeEl.value = example.code;
		if (ready) run();
	}

	EXAMPLES.forEach(function (example, index) {
		var option = document.createElement('option');
		option.value = String(index);
		option.textContent = example.name;
		examplesEl.appendChild(option);
	});

	runEl.addEventListener('click', run);
	examplesEl.addEventListener('change', function () {
		loadExample(Number(examplesEl.value));
	});
	codeEl.addEventListener('keydown', function (event) {
		if ((event.ctrlKey || event.metaKey) && (event.key === 'Enter' || event.keyCode === 13)) {
			event.preventDefault();
			run();
		}
	});

	setBusy(true);
	boot();
})();
