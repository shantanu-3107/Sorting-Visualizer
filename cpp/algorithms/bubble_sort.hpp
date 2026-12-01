#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

inline SortResult bubble_sort(std::vector<int> arr) {
    Tracer tracer("bubble", arr);
    int n = static_cast<int>(arr.size());
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; ++j) {
            std::ostringstream msg;
            msg << "Compare arr[" << j << "]=" << arr[j] << " and arr[" << (j + 1) << "]=" << arr[j + 1];
            tracer.compare(arr, j, j + 1, 18, msg.str());
            if (arr[j] > arr[j + 1]) {
                std::ostringstream smsg;
                smsg << "Swap " << arr[j] << " and " << arr[j + 1] << " (left > right)";
                tracer.swap_vals(arr, j, j + 1, 21, smsg.str());
                swapped = true;
            }
        }
        tracer.mark_sorted(arr, n - i - 1, 25, "Largest unsorted element bubbled to final position");
        if (!swapped) {
            for (int k = n - i - 2; k >= 0; --k) {
                tracer.mark_sorted(arr, k, 28, "No swaps in pass; remaining prefix is already sorted");
            }
            break;
        }
    }
    if (n > 0) tracer.mark_sorted(arr, 0, 33, "First element is in final position");
    tracer.finish(arr, 34, "Bubble Sort complete");
    return tracer.result();
}

}  // namespace sortviz
