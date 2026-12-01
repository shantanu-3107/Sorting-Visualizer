@echo off
setlocal
if not exist build mkdir build

where g++ >nul 2>&1
if %ERRORLEVEL%==0 (
    echo Compiling C++ sorting engine...
    g++ -std=c++14 -O2 -Wall -Wextra cpp\main.cpp -o build\sort_engine.exe
)

where node >nul 2>&1
if %ERRORLEVEL%==0 (
    echo Starting Web Visualizer at http://localhost:3000 ...
    start "" http://localhost:3000
    node server.js
) else (
    if exist build\sort_engine.exe (
        echo Node.js not found. Launching C++ Terminal Visualizer...
        build\sort_engine.exe
    ) else (
        echo Please install g++ or Node.js to run the visualizer.
    )
)
