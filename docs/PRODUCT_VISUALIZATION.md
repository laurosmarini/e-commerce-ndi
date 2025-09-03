# Product Visualization Features

The product visualization system provides advanced 3D viewing capabilities for e-commerce products.

## Core Components

### Product Loader
Handles loading of 3D models in GLTF/GLB format with:
- Progress tracking
- Error handling
- Texture loading
- KTX2 texture compression support

### Scale-Aware Rendering
Automatically scales 3D models to their real-world dimensions:
- Configurable real-world size parameters
- Model unit to meter conversion
- Visual size consistency across devices

### Material Selection UI
Interactive material selection interface:
- Multiple material presets (metal, plastic, wood, glass)
- Real-time material preview
- PBR (Physically Based Rendering) materials

### Product Inspection
Advanced viewing controls:
- Zoom (up to 100x magnification)
- 360° rotation
- Pan functionality
- Gesture-based controls

## Technical Implementation

### Model Loading Pipeline
1. GLTF/GLB file loading with useGLTF hook
2. Texture loading with useTexture hook
3. Progress tracking with useProgress hook
4. Error handling and fallbacks

### Scale Calculation
The system calculates the proper scale factor by:
1. Comparing real-world dimensions to model dimensions
2. Using the largest dimension for scale calculation
3. Applying uniform scaling to maintain proportions

### Material System
Materials are implemented using Three.js MeshStandardMaterial with:
- Color properties
- Roughness and metalness parameters
- Optional texture maps
- Real-time parameter adjustment

## Performance Considerations

- Models are automatically simplified based on distance (LOD)
- Texture compression reduces loading times
- Progressive loading shows wireframe while loading
- Memory management for large models