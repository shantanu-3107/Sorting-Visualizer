#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

namespace detail {

inline void sift_down(std::vector<int>& arr, int heap_size, int root, Tracer& tracer) {
    while (true) {
        int largest = root;
        int left = 2 * root + 1;
        int right = 2 * root + 2;

        if (left < heap_size) {
            std::ostringstream msg;
            msg << "Compare left child arr[" << left << "]=" << arr[left]
                << " with root arr[" << largest << "]=" << arr[largest];
            tracer.compare(arr, left, largest, 18, msg.str());
            if (arr[left] > arr[largest]) {
                largest = left;
            }
        }

        if (right < heap_size) {
            std::ostringstream msg;
            msg << "Compare right child arr[" << right << "]=" << arr[right]
                << " with current largest arr[" << largest << "]=" << arr[largest];
            tracer.compare(arr, right, largest, 28, msg.str());
            if (arr[right] > arr[largest]) {
                largest = right;
            }
        }

        if (largest == root) break;

        std::ostringstream smsg;
        smsg << "Sift down: swap arr[" << root << "]=" << arr[root]
             << " with larger child arr[" << largest << "]=" << arr[largest];
        tracer.swap_vals(arr, root, largest, 40, smsg.str());
        root = largest;
    }
}

}  // namespace detail

inline SortResult heap_sort(std::vector<int> arr) {
    Tracer tracer("heap", arr);
    int n = static_cast<int>(arr.size());

    tracer.range(arr, 0, n - 1, 51, "Phase 1: Build max-heap bottom-up");
    for (int i = n / 2 - 1; i >= 0; --i) {
        detail::sift_down(arr, n, i, tracer);
    }

    for (int end = n - 1; end > 0; --end) {
        std::ostringstream smsg;
        smsg << "Extract max arr[0]=" << arr[0] << " to sorted index " << end;
        tracer.swap_vals(arr, 0, end, 59, smsg.str());
        tracer.mark_sorted(arr, end, 60, "Maximum placed into final sorted suffix");
        tracer.range(arr, 0, end - 1, 61, "Restore max-heap on remaining prefix");
        detail::sift_down(arr, end, 0, tracer);
    }

    if (n > 0) tracer.mark_sorted(arr, 0, 65, "Final root element is sorted");
    tracer.finish(arr, 66, "Heap Sort complete");
    return tracer.result();
}

}  // namespace sortviz
