#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

namespace detail {

inline int partition_lomuto(std::vector<int>& arr, int low, int high, Tracer& tracer) {
    int pivot_val = arr[high];
    std::ostringstream pmsg;
    pmsg << "Choose pivot arr[" << high << "]=" << pivot_val << " for range [" << low << ".." << high << "]";
    tracer.pivot(arr, high, 12, pmsg.str());

    int i = low - 1;
    for (int j = low; j < high; ++j) {
        std::ostringstream cmsg;
        cmsg << "Compare arr[" << j << "]=" << arr[j] << " <= pivot (" << pivot_val << ")";
        tracer.compare(arr, j, high, 20, cmsg.str());
        if (arr[j] <= pivot_val) {
            ++i;
            if (i != j) {
                std::ostringstream smsg;
                smsg << "Swap arr[" << i << "]=" << arr[i] << " and arr[" << j << "]=" << arr[j]
                     << " into <= pivot region";
                tracer.swap_vals(arr, i, j, 26, smsg.str());
            }
        }
    }
    if (i + 1 != high) {
        std::ostringstream smsg;
        smsg << "Place pivot " << pivot_val << " into final partition index " << (i + 1);
        tracer.swap_vals(arr, i + 1, high, 34, smsg.str());
    }
    tracer.mark_sorted(arr, i + 1, 36, "Pivot is now in its final sorted position");
    return i + 1;
}

inline void quick_sort_rec(std::vector<int>& arr, int low, int high, Tracer& tracer) {
    if (low < high) {
        std::ostringstream rmsg;
        rmsg << "Partition subarray [" << low << ".." << high << "]";
        tracer.range(arr, low, high, 42, rmsg.str());
        int pi = partition_lomuto(arr, low, high, tracer);
        quick_sort_rec(arr, low, pi - 1, tracer);
        quick_sort_rec(arr, pi + 1, high, tracer);
    } else if (low == high && low >= 0 && low < static_cast<int>(arr.size())) {
        tracer.mark_sorted(arr, low, 48, "Single-element partition is sorted");
    }
}

}  // namespace detail

inline SortResult quick_sort(std::vector<int> arr) {
    Tracer tracer("quick", arr);
    int n = static_cast<int>(arr.size());
    if (n > 0) {
        detail::quick_sort_rec(arr, 0, n - 1, tracer);
    }
    tracer.finish(arr, 59, "Quick Sort complete");
    return tracer.result();
}

}  // namespace sortviz
