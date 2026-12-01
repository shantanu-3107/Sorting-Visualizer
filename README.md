# C++ Sorting Algorithm Visualizer

An interactive **C++ sorting visualizer** with both a **Web UI** (animated bars, live C++ line-by-line highlighting, step scrubber, and algorithm benchmark comparison) and a **Terminal CLI Visualizer** written in standard C++.

Select any sorting algorithm — **Merge Sort, Quick Sort, Insertion Sort, Bubble Sort, Selection Sort, Heap Sort, or Shell Sort** — and watch exactly how the C++ implementation compares, swaps, partitions, shifts, and merges elements step by step.

## Features

- **7 Real C++ Sorting Implementations** (`cpp/algorithms/*.hpp`):
  - **Merge Sort** (`O(n log n)`): Divide-and-conquer subarray range highlights + merge writes
  - **Quick Sort** (`O(n log n)` avg): Lomuto pivot selection + partition tracking
  - **Insertion Sort** (`O(n^2)`): Key selection + sorted prefix shifting
  - **Bubble Sort** (`O(n^2)`): Adjacent pair comparisons + early-exit optimization
  - **Selection Sort** (`O(n^2)`): Minimum scanning across the unsorted suffix
  - **Heap Sort** (`O(n log n)`): Bottom-up max-heap construction + root extraction
  - **Shell Sort** (`O(n log^2 n)`): Shrinking-gap insertion passes
- **Two Ways to Run**:
  1. **Interactive Web Visualizer (`server.js` + `web/`)**:
     - Zero external npm dependencies (uses Node.js built-in `http` module)
     - Executes the compiled C++ binary (`build/sort_engine`) to produce real C++ execution traces (with an automatic JS mirror fallback if a C++ compiler isn't installed yet)
     - Displays the actual `.hpp` C++ source code with **live active line highlighting**
     - Play / Pause, Step Forward / Backward, Speed control (`1x`–`8x`), Scrubber timeline, Presets (`Random`, `Reversed`, `Nearly Sorted`, `Few Unique`, `Custom`), and **Compare All** benchmark table
  2. **C++ Terminal Visualizer (`cpp/main.cpp`)**:
     - Interactive console menu with ANSI-colored bar charts, step narration, manual step-by-step mode, and an all-algorithm comparison table

## Project Structure

```text
cpp-sorting-visualizer/
├── cpp/
│   ├── main.cpp                    # C++ CLI visualizer & --json / --bench engine
│   ├── trace.hpp                   # Step recorder & JSON serializer
│   └── algorithms/
│       ├── bubble_sort.hpp
│       ├── selection_sort.hpp
│       ├── insertion_sort.hpp
│       ├── merge_sort.hpp
│       ├── quick_sort.hpp
│       ├── heap_sort.hpp
│       └── shell_sort.hpp
├── web/
│   ├── index.html                  # Interactive visualizer UI
│   ├── styles.css
│   └── app.js
├── server.js                       # Zero-dependency Node server + C++ bridge
├── Makefile
├── CMakeLists.txt
├── run.bat / run.ps1 / run.sh      # One-command launchers
└── README.md
```

## Quick Start

### Option 1: One-Command Launch (Web UI + C++ Engine)

- **Windows (Command Prompt / Explorer):**
  ```bat
  run.bat
  ```
- **Windows (PowerShell):**
  ```powershell
  .\run.ps1
  ```
- **macOS / Linux:**
  ```bash
  chmod +x run.sh
  ./run.sh
  ```

Then open **http://localhost:3000** in your browser.

### Option 2: Compile & Run Only the C++ Terminal Visualizer

```bash
# Compile with g++
mkdir -p build
g++ -std=c++14 -O2 -Wall -Wextra cpp/main.cpp -o build/sort_engine

# Run interactive terminal visualizer
./build/sort_engine
```

Or on Windows PowerShell:
```powershell
mkdir build -Force
g++ -std=c++14 -O2 -Wall -Wextra cpp\main.cpp -o build\sort_engine.exe
.\build\sort_engine.exe
```

You can also inspect raw JSON traces directly from the C++ binary:
```bash
./build/sort_engine --json merge 38,27,43,3,9,82,10
./build/sort_engine --bench 38,27,43,3,9,82,10
```

## Pushing to GitHub

This folder is already initialized as a local Git repository. To publish it to your GitHub account:

1. Create a new empty repository on GitHub (e.g., `cpp-sorting-visualizer`).
2. Link the remote and push:
   ```bash
   git remote add origin https://github.com/<your-username>/cpp-sorting-visualizer.git
   git branch -M main
   git push -u origin main
   ```
