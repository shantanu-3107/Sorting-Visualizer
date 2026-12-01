#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

inline SortResult selection_sort(std::vector<int> arr) {
    Tracer tracer("selection", arr);
    int n = static_cast<int>(arr.size());
    for (int i = 0; i < n - 1; ++i) {
        int min_idx = i;
        tracer.range(arr, i, n - 1, 12, "Scan unsorted suffix for the minimum element");
        for (int j = i + 1; j < n; ++j) {
            std::ostringstream msg;
            msg << "Compare candidate arr[" << j << "]=" << arr[j]
                << " with current min arr[" << min_idx << "]=" << arr[min_idx];
            tracer.compare(arr, j, min_idx, 18, msg.str());
            if (arr[j] < arr[min_idx]) {
                min_idx = j;
                std::ostringstream pmsg;
                pmsg << "New minimum found at index " << min_idx << " (value " << arr[min_idx] << ")";
                tracer.pivot(arr, min_idx, 19, pmsg.str());
            }
        }
        if (min_idx != i) {
            std::ostringstream smsg;
            smsg << "Swap minimum arr[" << min_idx << "]=" << arr[min_idx]
                 << " into position " << i;
            tracer.swap_vals(arr, i, min_idx, 28, smsg.str());
        }
        tracer.mark_sorted(arr, i, 30, "Index placed into sorted prefix");
    }
    if (n > 0) tracer.mark_sorted(arr, n - 1, 32, "Final element is sorted");
    tracer.finish(arr, 33, "Selection Sort complete");
    return tracer.result();
}

}  // namespace sortviz
