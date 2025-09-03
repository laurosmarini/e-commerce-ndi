#!/bin/bash

# Build script for WASM modules

# Install wasm-pack if not already installed
if ! command -v wasm-pack &> /dev/null
then
    echo "Installing wasm-pack..."
    curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh
fi

# Build the gesture recognition module
echo "Building gesture recognition module..."
cd wasm/gesture-recognition
wasm-pack build --target web --out-dir ../../../src/lib/gesture-recognition

# Build the model processor module
echo "Building model processor module..."
cd ../model-processor
wasm-pack build --target web --out-dir ../../../src/lib/model-processor

echo "All WASM modules built successfully!"