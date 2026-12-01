cmake_minimum_required(VERSION 3.10)
project(CppSortingVisualizer LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 14)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_executable(sort_engine cpp/main.cpp)
target_include_directories(sort_engine PRIVATE cpp)

if(MSVC)
    target_compile_options(sort_engine PRIVATE /W4)
else()
    target_compile_options(sort_engine PRIVATE -Wall -Wextra -O2)
endif()
