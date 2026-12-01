CXX ?= g++
CXXFLAGS ?= -std=c++14 -O2 -Wall -Wextra

ifeq ($(OS),Windows_NT)
	TARGET = build/sort_engine.exe
	MKDIR = if not exist build mkdir build
else
	TARGET = build/sort_engine
	MKDIR = mkdir -p build
endif

all: $(TARGET)

$(TARGET): cpp/main.cpp cpp/trace.hpp cpp/algorithms/*.hpp
	$(MKDIR)
	$(CXX) $(CXXFLAGS) cpp/main.cpp -o $(TARGET)

cli: $(TARGET)
	./$(TARGET)

web: $(TARGET)
	node server.js

clean:
ifeq ($(OS),Windows_NT)
	if exist build rmdir /s /q build
else
	rm -rf build
endif

.PHONY: all cli web clean
