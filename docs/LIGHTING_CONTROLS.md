# Lighting Controls

The lighting system provides advanced illumination controls for realistic 3D product visualization.

## Core Features

### HDR Environment Maps
High Dynamic Range environment maps provide realistic lighting and reflections:
- Equirectangular HDR texture loading
- PMREM (Prefiltered Mipmapped Radiance Environment Map) generation
- Real-time environment mapping
- Intensity control

### Dynamic Shadows
Real-time shadow rendering with configurable properties:
- Shadow opacity control
- Shadow blur adjustment
- Enable/disable toggle
- Automatic shadow casting for all objects

### Light Temperature Adjustment
Color temperature control simulates different lighting conditions:
- Kelvin temperature scale (1000K-12000K)
- Real-time color conversion
- Visual temperature slider with gradient display
- Custom color picker override

### Intensity Control
Adjust overall lighting brightness:
- Linear intensity scaling
- Real-time updates
- Range from 0 (complete darkness) to 2 (double brightness)

## Technical Implementation

### HDR Environment Mapping
1. Load equirectangular HDR texture
2. Generate PMREM for efficient rendering
3. Apply to scene environment and background
4. Clean up temporary resources

### Shadow System
1. Create shadow receiver plane
2. Configure shadow material with opacity
3. Enable shadow casting for all meshes
4. Dynamic enable/disable based on settings

### Light Temperature
1. Kelvin to RGB conversion algorithm
2. Real-time material color updates
3. Visual slider with temperature gradient
4. Integration with Three.js lighting system

## Performance Considerations

- HDR environment maps are processed with PMREM for efficient rendering
- Shadows use optimized shadow mapping techniques
- Light calculations are batched for performance
- Memory is properly managed with texture disposal