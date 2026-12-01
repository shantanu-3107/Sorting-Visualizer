#!/usr/bin/env bash
set -e

mkdir -p build

if command -v g++ >/dev/null 2>&1; then
  echo "Compiling C++ sorting engine..."
  g++ -std=c++14 -O2 -Wall -Wextra cpp/main.cpp -o build/sort_engine
elif command -v clang++ >/dev/null 2>&1; then
  echo "Compiling C++ sorting engine with clang++..."
  clang++ -std=c++14 -O2 -Wall -Wextra cpp/main.cpp -o build/sort_engine
fi

if [[ "${1:-}" == "--cli" ]]; then
  ./build/sort_engine
  exit 0
fi

if command -v node >/dev/null 2>&1; then
  echo "Starting Web Visualizer at http://localhost:3000 ..."
  node server.js
elif [[ -x ./build/sort_engine ]]; then
  ./build/sort_engine
else
  echo "Please install g++ (or clang++) and/or Node.js."
  exit 1
fi
