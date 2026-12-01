#pragma once

#include "../trace.hpp"
#include <sstream>
#include <vector>

namespace sortviz {

namespace detail {

inline void merge_halves(std::vector<int>& arr, int left, int mid, int right, Tracer& tracer) {
    std::vector<int> left_part(arr.begin() + left, arr.begin() + mid + 1);
    std::vector<int> right_part(arr.begin() + mid + 1, arr.begin() + right + 1);

    std::ostringstream rmsg;
    rmsg << "Merge sorted halves [" << left << ".." << mid << "] and [" << (mid + 1) << ".." << right << "]";
    tracer.range(arr, left, right, 11, rmsg.str());

    size_t i = 0, j = 0;
    int k = left;
    while (i < left_part.size() && j < right_part.size()) {
        std::ostringstream cmsg;
        cmsg << "Compare left=" << left_part[i] << " and right=" << right_part[j];
        tracer.compare(arr, left + static_cast<int>(i), mid + 1 + static_cast<int>(j), 21, cmsg.str());
        if (left_part[i] <= right_part[j]) {
            std::ostringstream omsg;
            omsg << "Write smaller value " << left_part[i] << " into arr[" << k << "]";
            tracer.overwrite(arr, k, left_part[i], 27, omsg.str());
            ++i;
        } else {
            std::ostringstream omsg;
            omsg << "Write smaller value " << right_part[j] << " into arr[" << k << "]";
            tracer.overwrite(arr, k, right_part[j], 32, omsg.str());
            ++j;
        }
        ++k;
    }

    while (i < left_part.size()) {
        std::ostringstream omsg;
        omsg << "Copy remaining left value " << left_part[i] << " into arr[" << k << "]";
        tracer.overwrite(arr, k, left_part[i], 41, omsg.str());
        ++i;
        ++k;
    }

    while (j < right_part.size()) {
        std::ostringstream omsg;
        omsg << "Copy remaining right value " << right_part[j] << " into arr[" << k << "]";
        tracer.overwrite(arr, k, right_part[j], 49, omsg.str());
        ++j;
        ++k;
    }
}

inline void merge_sort_rec(std::vector<int>& arr, int left, int right, Tracer& tracer) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    std::ostringstream dmsg;
    dmsg << "Divide [" << left << ".." << right << "] at mid=" << mid;
    tracer.range(arr, left, right, 56, dmsg.str());

    merge_sort_rec(arr, left, mid, tracer);
    merge_sort_rec(arr, mid + 1, right, tracer);
    merge_halves(arr, left, mid, right, tracer);
}

}  // namespace detail

inline SortResult merge_sort(std::vector<int> arr) {
    Tracer tracer("merge", arr);
    int n = static_cast<int>(arr.size());
    if (n > 1) {
        detail::merge_sort_rec(arr, 0, n - 1, tracer);
    }
    for (int i = 0; i < n; ++i) {
        tracer.mark_sorted(arr, i, 74, "Element in final merged order");
    }
    tracer.finish(arr, 76, "Merge Sort complete");
    return tracer.result();
}

}  // namespace sortviz
