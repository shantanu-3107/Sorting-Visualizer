#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

inline SortResult insertion_sort(std::vector<int> arr) {
    Tracer tracer("insertion", arr);
    int n = static_cast<int>(arr.size());
    if (n > 0) tracer.mark_sorted(arr, 0, 11, "Single-element prefix [0..0] is trivially sorted");

    for (int i = 1; i < n; ++i) {
        int key = arr[i];
        int j = i - 1;
        std::ostringstream kmsg;
        kmsg << "Pick key arr[" << i << "]=" << key << " to insert into sorted prefix [0.." << (i - 1) << "]";
        tracer.pivot(arr, i, 14, kmsg.str());

        while (j >= 0) {
            std::ostringstream cmsg;
            cmsg << "Compare arr[" << j << "]=" << arr[j] << " > key (" << key << ")";
            tracer.compare(arr, j, j + 1, 20, cmsg.str());
            if (arr[j] > key) {
                std::ostringstream omsg;
                omsg << "Shift arr[" << j << "]=" << arr[j] << " right to index " << (j + 1);
                tracer.overwrite(arr, j + 1, arr[j], 26, omsg.str());
                --j;
            } else {
                break;
            }
        }
        std::ostringstream imsg;
        imsg << "Insert key " << key << " at index " << (j + 1);
        tracer.overwrite(arr, j + 1, key, 34, imsg.str());
        tracer.mark_sorted(arr, i, 35, "Sorted prefix expanded");
    }
    tracer.finish(arr, 37, "Insertion Sort complete");
    return tracer.result();
}

}  // namespace sortviz
