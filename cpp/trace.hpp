#pragma once

#include <iostream>
#include <sstream>
#include <string>
#include <vector>

namespace sortviz {

struct Step {
    std::string type;          // "compare", "swap", "overwrite", "pivot", "range", "sorted", "done"
    std::vector<int> indices;  // active indices (or [left, right] for "range")
    std::vector<int> array;    // snapshot of array at this step
    int line;                  // 1-based line in the algorithm snippet/file
    std::string message;       // human-readable explanation
    int comparisons;
    int swaps;
    int writes;
};

struct SortResult {
    std::string algorithm;
    std::vector<int> initial;
    std::vector<int> sorted;
    std::vector<Step> steps;
    int comparisons = 0;
    int swaps = 0;
    int writes = 0;
};

class Tracer {
public:
    explicit Tracer(const std::string& algo, const std::vector<int>& initial)
        : result_{algo, initial, initial, {}, 0, 0, 0} {}

    void compare(const std::vector<int>& arr, int i, int j, int line, const std::string& msg) {
        result_.comparisons++;
        push("compare", {i, j}, arr, line, msg);
    }

    void swap_vals(std::vector<int>& arr, int i, int j, int line, const std::string& msg) {
        int tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
        result_.swaps++;
        result_.writes += 2;
        push("swap", {i, j}, arr, line, msg);
    }

    void overwrite(std::vector<int>& arr, int idx, int val, int line, const std::string& msg) {
        arr[idx] = val;
        result_.writes++;
        push("overwrite", {idx}, arr, line, msg);
    }

    void pivot(const std::vector<int>& arr, int idx, int line, const std::string& msg) {
        push("pivot", {idx}, arr, line, msg);
    }

    void range(const std::vector<int>& arr, int left, int right, int line, const std::string& msg) {
        push("range", {left, right}, arr, line, msg);
    }

    void mark_sorted(const std::vector<int>& arr, int idx, int line, const std::string& msg) {
        push("sorted", {idx}, arr, line, msg);
    }

    void finish(const std::vector<int>& arr, int line, const std::string& msg) {
        result_.sorted = arr;
        push("done", {}, arr, line, msg);
    }

    const SortResult& result() const { return result_; }

private:
    SortResult result_;

    void push(const std::string& type,
              const std::vector<int>& indices,
              const std::vector<int>& arr,
              int line,
              const std::string& msg) {
        Step s;
        s.type = type;
        s.indices = indices;
        s.array = arr;
        s.line = line;
        s.message = msg;
        s.comparisons = result_.comparisons;
        s.swaps = result_.swaps;
        s.writes = result_.writes;
        result_.steps.push_back(s);
    }
};

inline std::string escape_json(const std::string& s) {
    std::ostringstream out;
    for (size_t i = 0; i < s.size(); ++i) {
        char c = s[i];
        switch (c) {
            case '"': out << "\\\""; break;
            case '\\': out << "\\\\"; break;
            case '\n': out << "\\n"; break;
            case '\r': out << "\\r"; break;
            case '\t': out << "\\t"; break;
            default: out << c; break;
        }
    }
    return out.str();
}

inline void print_int_array(std::ostream& os, const std::vector<int>& v) {
    os << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i > 0) os << ",";
        os << v[i];
    }
    os << "]";
}

inline std::string to_json(const SortResult& res) {
    std::ostringstream os;
    os << "{";
    os << "\"algorithm\":\"" << escape_json(res.algorithm) << "\",";
    os << "\"engine\":\"cpp\",";
    os << "\"initial\":";
    print_int_array(os, res.initial);
    os << ",\"sorted\":";
    print_int_array(os, res.sorted);
    os << ",\"stats\":{";
    os << "\"comparisons\":" << res.comparisons << ",";
    os << "\"swaps\":" << res.swaps << ",";
    os << "\"writes\":" << res.writes << ",";
    os << "\"steps\":" << res.steps.size();
    os << "},\"steps\":[";
    for (size_t i = 0; i < res.steps.size(); ++i) {
        const Step& s = res.steps[i];
        if (i > 0) os << ",";
        os << "{";
        os << "\"type\":\"" << escape_json(s.type) << "\",";
        os << "\"indices\":";
        print_int_array(os, s.indices);
        os << ",\"array\":";
        print_int_array(os, s.array);
        os << ",\"line\":" << s.line << ",";
        os << "\"comparisons\":" << s.comparisons << ",";
        os << "\"swaps\":" << s.swaps << ",";
        os << "\"writes\":" << s.writes << ",";
        os << "\"message\":\"" << escape_json(s.message) << "\"";
        os << "}";
    }
    os << "]}";
    return os.str();
}

}  // namespace sortviz
