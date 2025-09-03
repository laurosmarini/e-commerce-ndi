#!/bin/bash

# Build script for C++ modules

# Source Emscripten environment
source emsdk/emsdk_env.sh

# Create output directory
mkdir -p src/lib/cpp-modules

# Build physics module
echo "Building physics module..."
emcc cpp-modules/physics.cpp \
  -o src/lib/cpp-modules/physics.js \
  -s EXPORTED_FUNCTIONS='["_createRigidBody", "_destroyRigidBody", "_setRigidBodyPosition", "_getRigidBodyPosition", "_applyForceToRigidBody", "_updateRigidBody", "_checkSphereCollision"]' \
  -s EXPORTED_RUNTIME_METHODS='["ccall", "cwrap"]' \
  -s MODULARIZE=1 \
  -s EXPORT_NAME="PhysicsModule" \
  --bind

echo "C++ module built successfully!"