const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const WEB_DIR = path.join(ROOT_DIR, 'web');
const CPP_DIR = path.join(ROOT_DIR, 'cpp');
const BUILD_DIR = path.join(ROOT_DIR, 'build');
const IS_WIN = process.platform === 'win32';
const BINARY_PATH = path.join(BUILD_DIR, IS_WIN ? 'sort_engine.exe' : 'sort_engine');

const ALGORITHMS = [
  {
    id: 'merge',
    name: 'Merge Sort',
    file: 'merge_sort.hpp',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    summary: 'Divide-and-conquer algorithm that splits the array into halves, recursively sorts each half, and merges them in linear time.'
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    file: 'quick_sort.hpp',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n^2)',
    space: 'O(log n)',
    stable: false,
    summary: 'Divide-and-conquer algorithm that picks a pivot, partitions smaller elements left and larger right, then sorts both partitions.'
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    file: 'insertion_sort.hpp',
    best: 'O(n)',
    average: 'O(n^2)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: true,
    summary: 'Builds a sorted prefix one element at a time by shifting larger elements right and inserting the key in place.'
  },
  {
    id: 'bubble',
    name: 'Bubble Sort',
    file: 'bubble_sort.hpp',
    best: 'O(n)',
    average: 'O(n^2)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: true,
    summary: 'Repeatedly steps through adjacent pairs and swaps out-of-order neighbors so larger values bubble to the end.'
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    file: 'selection_sort.hpp',
    best: 'O(n^2)',
    average: 'O(n^2)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: false,
    summary: 'Scans the unsorted suffix to find the minimum element and swaps it into the next sorted position.'
  },
  {
    id: 'heap',
    name: 'Heap Sort',
    file: 'heap_sort.hpp',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: false,
    summary: 'Builds a max-heap in place, then repeatedly extracts the largest root element to the end and restores the heap.'
  },
  {
    id: 'shell',
    name: 'Shell Sort',
    file: 'shell_sort.hpp',
    best: 'O(n log n)',
    average: 'O(n log^2 n)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: false,
    summary: 'Generalizes insertion sort by comparing and shifting elements separated by shrinking gap intervals.'
  }
];

function ensureCppBinary() {
  if (fs.existsSync(BINARY_PATH)) {
    return true;
  }
  const sourcePath = path.join(CPP_DIR, 'main.cpp');
  if (!fs.existsSync(sourcePath)) return false;

  try {
    fs.mkdirSync(BUILD_DIR, { recursive: true });
    for (const compiler of ['g++', 'clang++']) {
      const res = spawnSync(
        compiler,
        ['-std=c++14', '-O2', '-Wall', '-Wextra', sourcePath, '-o', BINARY_PATH],
        { cwd: ROOT_DIR, encoding: 'utf8', timeout: 15000 }
      );
      if (res.status === 0 && fs.existsSync(BINARY_PATH)) {
        console.log(`[C++ Engine] Compiled successfully using ${compiler}: ${BINARY_PATH}`);
        return true;
      }
    }
  } catch (err) {
    // Fallback handled gracefully below
  }
  return false;
}

let cppAvailable = ensureCppBinary();

function parseArrayParam(raw) {
  if (!raw) return [38, 27, 43, 3, 9, 82, 10, 54, 19, 67, 25, 48];
  const nums = String(raw)
    .split(',')
    .map((x) => parseInt(x.trim(), 10))
    .filter((n) => Number.isFinite(n));
  if (nums.length === 0) return [38, 27, 43, 3, 9, 82, 10];
  return nums.slice(0, 60);
}

// Faithful JS mirror used only when C++ binary cannot run in the environment
function runFallbackSort(algoId, inputArr) {
  const arr = inputArr.slice();
  const initial = inputArr.slice();
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let writes = 0;

  const push = (type, indices, line, message) => {
    steps.push({
      type,
      indices,
      array: arr.slice(),
      line,
      comparisons,
      swaps,
      writes,
      message
    });
  };
  const cmp = (i, j, line, message) => {
    comparisons++;
    push('compare', [i, j], line, message);
  };
  const swp = (i, j, line, message) => {
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
    swaps++;
    writes += 2;
    push('swap', [i, j], line, message);
  };
  const ovr = (idx, val, line, message) => {
    arr[idx] = val;
    writes++;
    push('overwrite', [idx], line, message);
  };

  const n = arr.length;
  if (algoId === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        cmp(j, j + 1, 18, `Compare arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}`);
        if (arr[j] > arr[j + 1]) {
          swp(j, j + 1, 21, `Swap ${arr[j]} and ${arr[j + 1]} (left > right)`);
          swapped = true;
        }
      }
      push('sorted', [n - i - 1], 25, 'Largest unsorted element bubbled to final position');
      if (!swapped) {
        for (let k = n - i - 2; k >= 0; k--) {
          push('sorted', [k], 28, 'No swaps in pass; remaining prefix is already sorted');
        }
        break;
      }
    }
    if (n > 0) push('sorted', [0], 33, 'First element is in final position');
    push('done', [], 34, 'Bubble Sort complete');
  } else if (algoId === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      push('range', [i, n - 1], 12, 'Scan unsorted suffix for the minimum element');
      for (let j = i + 1; j < n; j++) {
        cmp(j, minIdx, 18, `Compare candidate arr[${j}]=${arr[j]} with current min arr[${minIdx}]=${arr[minIdx]}`);
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          push('pivot', [minIdx], 19, `New minimum found at index ${minIdx} (value ${arr[minIdx]})`);
        }
      }
      if (minIdx !== i) {
        swp(i, minIdx, 28, `Swap minimum arr[${minIdx}]=${arr[minIdx]} into position ${i}`);
      }
      push('sorted', [i], 30, 'Index placed into sorted prefix');
    }
    if (n > 0) push('sorted', [n - 1], 32, 'Final element is sorted');
    push('done', [], 33, 'Selection Sort complete');
  } else if (algoId === 'insertion') {
    if (n > 0) push('sorted', [0], 11, 'Single-element prefix [0..0] is trivially sorted');
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      push('pivot', [i], 14, `Pick key arr[${i}]=${key} to insert into sorted prefix [0..${i - 1}]`);
      while (j >= 0) {
        cmp(j, j + 1, 20, `Compare arr[${j}]=${arr[j]} > key (${key})`);
        if (arr[j] > key) {
          ovr(j + 1, arr[j], 26, `Shift arr[${j}]=${arr[j]} right to index ${j + 1}`);
          j--;
        } else {
          break;
        }
      }
      ovr(j + 1, key, 34, `Insert key ${key} at index ${j + 1}`);
      push('sorted', [i], 35, 'Sorted prefix expanded');
    }
    push('done', [], 37, 'Insertion Sort complete');
  } else if (algoId === 'merge') {
    const mergeHalves = (left, mid, right) => {
      const leftPart = arr.slice(left, mid + 1);
      const rightPart = arr.slice(mid + 1, right + 1);
      push('range', [left, right], 11, `Merge sorted halves [${left}..${mid}] and [${mid + 1}..${right}]`);
      let i = 0, j = 0, k = left;
      while (i < leftPart.length && j < rightPart.length) {
        cmp(left + i, mid + 1 + j, 21, `Compare left=${leftPart[i]} and right=${rightPart[j]}`);
        if (leftPart[i] <= rightPart[j]) {
          ovr(k, leftPart[i], 27, `Write smaller value ${leftPart[i]} into arr[${k}]`);
          i++;
        } else {
          ovr(k, rightPart[j], 32, `Write smaller value ${rightPart[j]} into arr[${k}]`);
          j++;
        }
        k++;
      }
      while (i < leftPart.length) {
        ovr(k, leftPart[i], 41, `Copy remaining left value ${leftPart[i]} into arr[${k}]`);
        i++;
        k++;
      }
      while (j < rightPart.length) {
        ovr(k, rightPart[j], 49, `Copy remaining right value ${rightPart[j]} into arr[${k}]`);
        j++;
        k++;
      }
    };
    const mergeRec = (left, right) => {
      if (left >= right) return;
      const mid = left + Math.floor((right - left) / 2);
      push('range', [left, right], 56, `Divide [${left}..${right}] at mid=${mid}`);
      mergeRec(left, mid);
      mergeRec(mid + 1, right);
      mergeHalves(left, mid, right);
    };
    if (n > 1) mergeRec(0, n - 1);
    for (let i = 0; i < n; i++) push('sorted', [i], 74, 'Element in final merged order');
    push('done', [], 76, 'Merge Sort complete');
  } else if (algoId === 'quick') {
    const partition = (low, high) => {
      const pivotVal = arr[high];
      push('pivot', [high], 12, `Choose pivot arr[${high}]=${pivotVal} for range [${low}..${high}]`);
      let i = low - 1;
      for (let j = low; j < high; j++) {
        cmp(j, high, 20, `Compare arr[${j}]=${arr[j]} <= pivot (${pivotVal})`);
        if (arr[j] <= pivotVal) {
          i++;
          if (i !== j) {
            swp(i, j, 26, `Swap arr[${i}]=${arr[i]} and arr[${j}]=${arr[j]} into <= pivot region`);
          }
        }
      }
      if (i + 1 !== high) {
        swp(i + 1, high, 34, `Place pivot ${pivotVal} into final partition index ${i + 1}`);
      }
      push('sorted', [i + 1], 36, 'Pivot is now in its final sorted position');
      return i + 1;
    };
    const quickRec = (low, high) => {
      if (low < high) {
        push('range', [low, high], 42, `Partition subarray [${low}..${high}]`);
        const pi = partition(low, high);
        quickRec(low, pi - 1);
        quickRec(pi + 1, high);
      } else if (low === high && low >= 0 && low < n) {
        push('sorted', [low], 48, 'Single-element partition is sorted');
      }
    };
    if (n > 0) quickRec(0, n - 1);
    push('done', [], 59, 'Quick Sort complete');
  } else if (algoId === 'heap') {
    const siftDown = (heapSize, root) => {
      while (true) {
        let largest = root;
        const left = 2 * root + 1;
        const right = 2 * root + 2;
        if (left < heapSize) {
          cmp(left, largest, 18, `Compare left child arr[${left}]=${arr[left]} with root arr[${largest}]=${arr[largest]}`);
          if (arr[left] > arr[largest]) largest = left;
        }
        if (right < heapSize) {
          cmp(right, largest, 28, `Compare right child arr[${right}]=${arr[right]} with current largest arr[${largest}]=${arr[largest]}`);
          if (arr[right] > arr[largest]) largest = right;
        }
        if (largest === root) break;
        swp(root, largest, 40, `Sift down: swap arr[${root}]=${arr[root]} with larger child arr[${largest}]=${arr[largest]}`);
        root = largest;
      }
    };
    push('range', [0, n - 1], 51, 'Phase 1: Build max-heap bottom-up');
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(n, i);
    for (let end = n - 1; end > 0; end--) {
      swp(0, end, 59, `Extract max arr[0]=${arr[0]} to sorted index ${end}`);
      push('sorted', [end], 60, 'Maximum placed into final sorted suffix');
      push('range', [0, end - 1], 61, 'Restore max-heap on remaining prefix');
      siftDown(end, 0);
    }
    if (n > 0) push('sorted', [0], 65, 'Final root element is sorted');
    push('done', [], 66, 'Heap Sort complete');
  } else if (algoId === 'shell') {
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      push('range', [0, n - 1], 13, `Pass with gap = ${gap}`);
      for (let i = gap; i < n; i++) {
        const temp = arr[i];
        let j = i;
        push('pivot', [i], 20, `Gapped insertion for arr[${i}]=${temp} (gap=${gap})`);
        while (j >= gap) {
          cmp(j - gap, j, 25, `Compare arr[${j - gap}]=${arr[j - gap]} > temp (${temp})`);
          if (arr[j - gap] > temp) {
            ovr(j, arr[j - gap], 29, `Shift arr[${j - gap}]=${arr[j - gap]} to index ${j}`);
            j -= gap;
          } else {
            break;
          }
        }
        if (j !== i) ovr(j, temp, 38, `Place temp ${temp} at index ${j}`);
      }
    }
    for (let i = 0; i < n; i++) push('sorted', [i], 44, 'Element in final sorted order');
    push('done', [], 46, 'Shell Sort complete');
  }

  return {
    algorithm: algoId,
    engine: 'js-fallback',
    initial,
    sorted: arr,
    stats: { comparisons, swaps, writes, steps: steps.length },
    steps
  };
}

function executeSort(algoId, nums) {
  const csv = nums.join(',');
  if (cppAvailable || ensureCppBinary()) {
    cppAvailable = true;
    try {
      const stdout = execFileSync(BINARY_PATH, ['--json', algoId, csv], {
        encoding: 'utf8',
        timeout: 8000,
        maxBuffer: 16 * 1024 * 1024
      });
      return JSON.parse(stdout);
    } catch (err) {
      cppAvailable = false;
    }
  }
  return runFallbackSort(algoId, nums);
}

function executeBenchmark(nums) {
  const csv = nums.join(',');
  if (cppAvailable || ensureCppBinary()) {
    cppAvailable = true;
    try {
      const stdout = execFileSync(BINARY_PATH, ['--bench', csv], {
        encoding: 'utf8',
        timeout: 8000,
        maxBuffer: 4 * 1024 * 1024
      });
      return JSON.parse(stdout);
    } catch (err) {
      cppAvailable = false;
    }
  }
  return {
    engine: 'js-fallback',
    results: ALGORITHMS.map((algo) => {
      const res = runFallbackSort(algo.id, nums);
      return {
        id: algo.id,
        name: algo.name,
        comparisons: res.stats.comparisons,
        swaps: res.stats.swaps,
        writes: res.stats.writes,
        steps: res.stats.steps
      };
    })
  };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  if (pathname === '/api/algorithms') {
    const payload = ALGORITHMS.map((algo) => {
      const filePath = path.join(CPP_DIR, 'algorithms', algo.file);
      let code = '';
      try {
        code = fs.readFileSync(filePath, 'utf8');
      } catch (e) {
        code = '// Source file not found';
      }
      return {
        ...algo,
        code
      };
    });
    return sendJson(res, 200, {
      cppEngineAvailable: cppAvailable,
      algorithms: payload
    });
  }

  if (pathname === '/api/sort') {
    const algo = parsedUrl.searchParams.get('algo') || 'merge';
    const valid = ALGORITHMS.some((a) => a.id === algo);
    if (!valid) {
      return sendJson(res, 400, { error: `Unknown algorithm: ${algo}` });
    }
    const nums = parseArrayParam(parsedUrl.searchParams.get('array'));
    return sendJson(res, 200, executeSort(algo, nums));
  }

  if (pathname === '/api/bench') {
    const nums = parseArrayParam(parsedUrl.searchParams.get('array'));
    return sendJson(res, 200, executeBenchmark(nums));
  }

  let relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  relPath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(WEB_DIR, relPath);

  if (!filePath.startsWith(WEB_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`C++ Sorting Visualizer running at http://localhost:${PORT}`);
  console.log(
    cppAvailable
      ? `[Engine] Using live C++ binary at ${BINARY_PATH}`
      : '[Engine] C++ binary not compiled yet; using JS mirror fallback (compile with `make` or `g++` for live C++ execution)'
  );
});
