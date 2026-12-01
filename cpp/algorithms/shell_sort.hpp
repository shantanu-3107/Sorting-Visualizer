#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

inline SortResult shell_sort(std::vector<int> arr) {
    Tracer tracer("shell", arr);
    int n = static_cast<int>(arr.size());

    for (int gap = n / 2; gap > 0; gap /= 2) {
        std::ostringstream gmsg;
        gmsg << "Pass with gap = " << gap;
        tracer.range(arr, 0, n - 1, 13, gmsg.str());

        for (int i = gap; i < n; ++i) {
            int temp = arr[i];
            int j = i;
            std::ostringstream pmsg;
            pmsg << "Gapped insertion for arr[" << i << "]=" << temp << " (gap=" << gap << ")";
            tracer.pivot(arr, i, 20, pmsg.str());

            while (j >= gap) {
                std::ostringstream cmsg;
                cmsg << "Compare arr[" << (j - gap) << "]=" << arr[j - gap] << " > temp (" << temp << ")";
                tracer.compare(arr, j - gap, j, 25, cmsg.str());
                if (arr[j - gap] > temp) {
                    std::ostringstream omsg;
                    omsg << "Shift arr[" << (j - gap) << "]=" << arr[j - gap] << " to index " << j;
                    tracer.overwrite(arr, j, arr[j - gap], 29, omsg.str());
                    j -= gap;
                } else {
                    break;
                }
            }
            if (j != i) {
                std::ostringstream imsg;
                imsg << "Place temp " << temp << " at index " << j;
                tracer.overwrite(arr, j, temp, 38, imsg.str());
            }
        }
    }

    for (int i = 0; i < n; ++i) {
        tracer.mark_sorted(arr, i, 44, "Element in final sorted order");
    }
    tracer.finish(arr, 46, "Shell Sort complete");
    return tracer.result();
}

}  // namespace sortviz
