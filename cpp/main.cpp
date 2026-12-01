#include "trace.hpp"
#include "algorithms/bubble_sort.hpp"
#include "algorithms/heap_sort.hpp"
#include "algorithms/insertion_sort.hpp"
#include "algorithms/merge_sort.hpp"
#include "algorithms/quick_sort.hpp"
#include "algorithms/selection_sort.hpp"
#include "algorithms/shell_sort.hpp"

#include <algorithm>
#include <cstdlib>
#include <ctime>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#else
#include <unistd.h>
#endif

namespace {

void sleep_ms(int ms) {
    if (ms <= 0) return;
#ifdef _WIN32
    Sleep(static_cast<DWORD>(ms));
#else
    usleep(static_cast<useconds_t>(ms) * 1000);
#endif
}

bool enable_ansi_colors() {
#ifdef _WIN32
    HANDLE hOut = GetStdHandle(STD_OUTPUT_HANDLE);
    if (hOut == INVALID_HANDLE_VALUE) return false;
    DWORD dwMode = 0;
    if (!GetConsoleMode(hOut, &dwMode)) return false;
    dwMode |= 0x0004; // ENABLE_VIRTUAL_TERMINAL_PROCESSING
    return SetConsoleMode(hOut, dwMode) != 0;
#else
    return true;
#endif
}

struct AlgoInfo {
    std::string id;
    std::string name;
    std::string time_complexity;
    std::string space_complexity;
};

const std::vector<AlgoInfo>& all_algos() {
    static const std::vector<AlgoInfo> algos = {
        {"bubble", "Bubble Sort", "O(n^2)", "O(1)"},
        {"selection", "Selection Sort", "O(n^2)", "O(1)"},
        {"insertion", "Insertion Sort", "O(n^2)", "O(1)"},
        {"merge", "Merge Sort", "O(n log n)", "O(n)"},
        {"quick", "Quick Sort", "O(n log n) avg", "O(log n)"},
        {"heap", "Heap Sort", "O(n log n)", "O(1)"},
        {"shell", "Shell Sort", "O(n log^2 n)", "O(1)"}
    };
    return algos;
}

sortviz::SortResult run_algorithm(const std::string& id, const std::vector<int>& arr) {
    if (id == "bubble") return sortviz::bubble_sort(arr);
    if (id == "selection") return sortviz::selection_sort(arr);
    if (id == "insertion") return sortviz::insertion_sort(arr);
    if (id == "merge") return sortviz::merge_sort(arr);
    if (id == "quick") return sortviz::quick_sort(arr);
    if (id == "heap") return sortviz::heap_sort(arr);
    if (id == "shell") return sortviz::shell_sort(arr);
    return sortviz::merge_sort(arr);
}

std::vector<int> parse_csv_ints(const std::string& csv) {
    std::vector<int> nums;
    std::stringstream ss(csv);
    std::string item;
    while (std::getline(ss, item, ',')) {
        if (!item.empty()) {
            nums.push_back(std::atoi(item.c_str()));
        }
    }
    return nums;
}

std::vector<int> make_preset(int choice) {
    if (choice == 2) {
        return {92, 81, 73, 64, 55, 46, 37, 28, 19, 11, 6, 3};
    }
    if (choice == 3) {
        return {8, 14, 21, 19, 28, 35, 42, 39, 51, 63, 58, 74};
    }
    std::vector<int> arr;
    for (int i = 0; i < 12; ++i) {
        arr.push_back(8 + (std::rand() % 88));
    }
    return arr;
}

bool contains_index(const std::vector<int>& indices, int idx) {
    for (size_t i = 0; i < indices.size(); ++i) {
        if (indices[i] == idx) return true;
    }
    return false;
}

void render_step_terminal(const sortviz::SortResult& res,
                          size_t step_idx,
                          const std::vector<bool>& sorted_mask,
                          bool ansi) {
    const sortviz::Step& s = res.steps[step_idx];
    const std::vector<int>& arr = s.array;
    int max_val = 1;
    for (size_t i = 0; i < arr.size(); ++i) {
        if (arr[i] > max_val) max_val = arr[i];
    }

    if (ansi) {
        std::cout << "\033[2J\033[H";
    } else {
        std::cout << "\n============================================================\n";
    }

    std::cout << "  C++ Sorting Visualizer  |  Algorithm: " << res.algorithm
              << "  |  Step " << (step_idx + 1) << "/" << res.steps.size() << "\n";
    std::cout << "  Comparisons: " << s.comparisons
              << "   Swaps: " << s.swaps
              << "   Writes: " << s.writes << "\n";
    std::cout << "  ----------------------------------------------------------\n";

    int range_l = -1, range_r = -1;
    if (s.type == "range" && s.indices.size() >= 2) {
        range_l = s.indices[0];
        range_r = s.indices[1];
    }

    for (size_t i = 0; i < arr.size(); ++i) {
        int idx = static_cast<int>(i);
        int bar_len = (arr[i] * 36) / max_val;
        if (bar_len < 1 && arr[i] > 0) bar_len = 1;

        std::string color = "";
        std::string reset = ansi ? "\033[0m" : "";
        std::string tag = "  ";

        bool is_active = (s.type != "range") && contains_index(s.indices, idx);
        if (is_active) {
            if (s.type == "compare") {
                color = ansi ? "\033[33m" : "";
                tag = "? ";
            } else if (s.type == "swap" || s.type == "overwrite") {
                color = ansi ? "\033[31m" : "";
                tag = "* ";
            } else if (s.type == "pivot") {
                color = ansi ? "\033[36m" : "";
                tag = "^ ";
            } else if (s.type == "sorted") {
                color = ansi ? "\033[32m" : "";
                tag = "+ ";
            }
        } else if (sorted_mask[i] || s.type == "done") {
            color = ansi ? "\033[32m" : "";
            tag = "+ ";
        } else if (range_l != -1 && idx >= range_l && idx <= range_r) {
            color = ansi ? "\033[34m" : "";
            tag = "| ";
        }

        std::cout << "  " << tag << "[" << std::setw(2) << i << "] "
                  << std::setw(3) << arr[i] << " " << color;
        for (int b = 0; b < bar_len; ++b) {
            std::cout << "#";
        }
        std::cout << reset << "\n";
    }

    std::cout << "  ----------------------------------------------------------\n";
    std::cout << "  Action [" << s.type << "]: " << s.message << "\n";
    std::cout.flush();
}

void run_interactive_cli() {
    bool ansi = enable_ansi_colors();
    std::srand(static_cast<unsigned int>(std::time(NULL)));

    while (true) {
        std::cout << "\n============================================================\n";
        std::cout << "           C++ SORTING ALGORITHM VISUALIZER (CLI)\n";
        std::cout << "============================================================\n";
        const std::vector<AlgoInfo>& algos = all_algos();
        for (size_t i = 0; i < algos.size(); ++i) {
            std::cout << "  " << (i + 1) << ". " << std::left << std::setw(18) << algos[i].name
                      << " Time: " << std::setw(15) << algos[i].time_complexity
                      << " Space: " << algos[i].space_complexity << "\n";
        }
        std::cout << "  8. Compare All Algorithms (Stats Table)\n";
        std::cout << "  0. Exit\n";
        std::cout << "------------------------------------------------------------\n";
        std::cout << "Select option: ";

        int choice = -1;
        if (!(std::cin >> choice)) break;
        if (choice == 0) break;
        if (choice < 1 || choice > 8) {
            std::cout << "Invalid choice. Please enter 0-8.\n";
            continue;
        }

        std::cout << "\nChoose input array:\n";
        std::cout << "  1. Random (12 numbers)\n";
        std::cout << "  2. Reversed (worst-case order)\n";
        std::cout << "  3. Nearly Sorted\n";
        std::cout << "  4. Custom (comma-separated, e.g. 42,15,8,23,4,16)\n";
        std::cout << "Array choice [1-4]: ";
        int arr_choice = 1;
        std::cin >> arr_choice;

        std::vector<int> input;
        if (arr_choice == 4) {
            std::cout << "Enter numbers separated by commas: ";
            std::string line;
            std::cin.ignore();
            std::getline(std::cin, line);
            input = parse_csv_ints(line);
            if (input.empty()) {
                std::cout << "Empty input; using random preset.\n";
                input = make_preset(1);
            }
        } else {
            input = make_preset(arr_choice);
        }

        if (choice == 8) {
            std::cout << "\nInitial array: ";
            sortviz::print_int_array(std::cout, input);
            std::cout << "\n\n";
            std::cout << std::left << std::setw(18) << "Algorithm"
                      << std::setw(14) << "Comparisons"
                      << std::setw(10) << "Swaps"
                      << std::setw(10) << "Writes"
                      << std::setw(10) << "Steps" << "\n";
            std::cout << "--------------------------------------------------------------\n";
            for (size_t i = 0; i < algos.size(); ++i) {
                sortviz::SortResult r = run_algorithm(algos[i].id, input);
                std::cout << std::left << std::setw(18) << algos[i].name
                          << std::setw(14) << r.comparisons
                          << std::setw(10) << r.swaps
                          << std::setw(10) << r.writes
                          << std::setw(10) << r.steps.size() << "\n";
            }
            continue;
        }

        std::cout << "\nPlayback speed: 1=Fast (80ms), 2=Medium (220ms), 3=Slow (500ms), 4=Manual Step: ";
        int speed_choice = 2;
        std::cin >> speed_choice;
        int delay = 220;
        bool manual = false;
        if (speed_choice == 1) delay = 80;
        else if (speed_choice == 3) delay = 500;
        else if (speed_choice == 4) {
            manual = true;
            std::cin.ignore();
        }

        const AlgoInfo& selected = algos[static_cast<size_t>(choice - 1)];
        sortviz::SortResult res = run_algorithm(selected.id, input);
        std::vector<bool> sorted_mask(input.size(), false);

        for (size_t s = 0; s < res.steps.size(); ++s) {
            if (res.steps[s].type == "sorted") {
                for (size_t k = 0; k < res.steps[s].indices.size(); ++k) {
                    int idx = res.steps[s].indices[k];
                    if (idx >= 0 && static_cast<size_t>(idx) < sorted_mask.size()) {
                        sorted_mask[static_cast<size_t>(idx)] = true;
                    }
                }
            }
            render_step_terminal(res, s, sorted_mask, ansi);
            if (manual) {
                std::cout << "  [Press Enter for next step]";
                std::string dummy;
                std::getline(std::cin, dummy);
            } else {
                sleep_ms(delay);
            }
        }
        std::cout << "\n  Finished " << selected.name << "! Sorted array: ";
        sortviz::print_int_array(std::cout, res.sorted);
        std::cout << "\n";
    }
}

}  // namespace

int main(int argc, char* argv[]) {
    if (argc >= 3 && std::string(argv[1]) == "--json") {
        std::string algo = argv[2];
        std::vector<int> arr = (argc >= 4) ? parse_csv_ints(argv[3])
                                           : std::vector<int>{38, 27, 43, 3, 9, 82, 10};
        if (arr.size() > 120) arr.resize(120);
        sortviz::SortResult res = run_algorithm(algo, arr);
        std::cout << sortviz::to_json(res) << "\n";
        return 0;
    }

    if (argc >= 2 && std::string(argv[1]) == "--bench") {
        std::vector<int> arr = (argc >= 3) ? parse_csv_ints(argv[2])
                                           : std::vector<int>{38, 27, 43, 3, 9, 82, 10};
        if (arr.size() > 120) arr.resize(120);
        const std::vector<AlgoInfo>& algos = all_algos();
        std::cout << "{\"engine\":\"cpp\",\"results\":[";
        for (size_t i = 0; i < algos.size(); ++i) {
            sortviz::SortResult res = run_algorithm(algos[i].id, arr);
            if (i > 0) std::cout << ",";
            std::cout << "{\"id\":\"" << algos[i].id << "\","
                      << "\"name\":\"" << algos[i].name << "\","
                      << "\"comparisons\":" << res.comparisons << ","
                      << "\"swaps\":" << res.swaps << ","
                      << "\"writes\":" << res.writes << ","
                      << "\"steps\":" << res.steps.size() << "}";
        }
        std::cout << "]}\n";
        return 0;
    }

    run_interactive_cli();
    return 0;
}
