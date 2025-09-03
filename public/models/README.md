# 3D Models

This directory contains 3D models used in the holographic e-commerce application.

## Model Format

All models should be in glTF/GLB format for optimal performance with Three.js.

## Texture Compression

Textures should be compressed using KTX2 format for better loading times and memory usage.

## Naming Convention

- Product models: `product-{id}.glb`
- Environment models: `environment-{name}.glb`
- UI models: `ui-{name}.glb`

## LOD System

Models should include multiple levels of detail:
- High: Full detail for close-up viewing
- Medium: Reduced polygons for mid-distance
- Low: Simplified geometry for distant viewing