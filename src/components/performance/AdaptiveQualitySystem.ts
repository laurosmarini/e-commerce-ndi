// Adaptive quality system
import performanceMonitoringService, { QualityLevel } from './PerformanceMonitoringService';

// Quality settings
export interface QualitySettings {
  textureQuality: number; // 0-3 (Low, Medium, High, Ultra)
  geometryQuality: number; // 0-3 (Low, Medium, High, Ultra)
  shaderQuality: number; // 0-3 (Low, Medium, High, Ultra)
  effectsQuality: number; // 0-3 (Low, Medium, High, Ultra)
  resolutionScale: number; // 0.5-2.0
  frameRateLimit: number; // 30-120
}

// Adaptive quality system
class AdaptiveQualitySystem {
  private currentSettings: QualitySettings = {
    textureQuality: 3,
    geometryQuality: 3,
    shaderQuality: 3,
    effectsQuality: 3,
    resolutionScale: 1.0,
    frameRateLimit: 60
  };
  
  private qualityPresets: { [key in QualityLevel]: QualitySettings } = {
    low: {
      textureQuality: 0,
      geometryQuality: 0,
      shaderQuality: 0,
      effectsQuality: 0,
      resolutionScale: 0.5,
      frameRateLimit: 30
    },
    medium: {
      textureQuality: 1,
      geometryQuality: 1,
      shaderQuality: 1,
      effectsQuality: 1,
      resolutionScale: 0.75,
      frameRateLimit: 45
    },
    high: {
      textureQuality: 2,
      geometryQuality: 2,
      shaderQuality: 2,
      effectsQuality: 2,
      resolutionScale: 1.0,
      frameRateLimit: 60
    },
    ultra: {
      textureQuality: 3,
      geometryQuality: 3,
      shaderQuality: 3,
      effectsQuality: 3,
      resolutionScale: 1.0,
      frameRateLimit: 120
    }
  };
  
  constructor() {
    // Subscribe to quality level changes
    performanceMonitoringService.subscribeToQualityChanges(
      this.handleQualityLevelChange.bind(this)
    );
  }
  
  // Handle quality level change from performance monitoring
  private handleQualityLevelChange(level: QualityLevel): void {
    this.applyQualityPreset(level);
  }
  
  // Apply quality preset
  private applyQualityPreset(level: QualityLevel): void {
    const preset = this.qualityPresets[level];
    this.currentSettings = { ...preset };
    
    console.log(`Applied ${level} quality preset:`, preset);
    
    // Notify subscribers of settings change
    this.notifySettingsChange();
  }
  
  // Get current quality settings
  getSettings(): QualitySettings {
    return { ...this.currentSettings };
  }
  
  // Manually set quality settings
  setSettings(settings: QualitySettings): void {
    this.currentSettings = { ...settings };
    this.notifySettingsChange();
  }
  
  // Get quality preset for current level
  getCurrentPreset(): QualitySettings {
    const level = performanceMonitoringService.getQualityLevel();
    return this.qualityPresets[level];
  }
  
  // Adjust texture quality
  adjustTextureQuality(adjustment: number): void {
    this.currentSettings.textureQuality = Math.max(0, Math.min(3, 
      this.currentSettings.textureQuality + adjustment));
    this.notifySettingsChange();
  }
  
  // Adjust geometry quality
  adjustGeometryQuality(adjustment: number): void {
    this.currentSettings.geometryQuality = Math.max(0, Math.min(3, 
      this.currentSettings.geometryQuality + adjustment));
    this.notifySettingsChange();
  }
  
  // Adjust shader quality
  adjustShaderQuality(adjustment: number): void {
    this.currentSettings.shaderQuality = Math.max(0, Math.min(3, 
      this.currentSettings.shaderQuality + adjustment));
    this.notifySettingsChange();
  }
  
  // Adjust effects quality
  adjustEffectsQuality(adjustment: number): void {
    this.currentSettings.effectsQuality = Math.max(0, Math.min(3, 
      this.currentSettings.effectsQuality + adjustment));
    this.notifySettingsChange();
  }
  
  // Adjust resolution scale
  adjustResolutionScale(adjustment: number): void {
    this.currentSettings.resolutionScale = Math.max(0.5, Math.min(2.0, 
      this.currentSettings.resolutionScale + adjustment));
    this.notifySettingsChange();
  }
  
  // Adjust frame rate limit
  adjustFrameRateLimit(adjustment: number): void {
    this.currentSettings.frameRateLimit = Math.max(30, Math.min(120, 
      this.currentSettings.frameRateLimit + adjustment));
    this.notifySettingsChange();
  }
  
  // Subscriptions for settings changes
  private settingsChangeSubscribers: ((settings: QualitySettings) => void)[] = [];
  
  // Subscribe to settings changes
  subscribeToSettingsChanges(callback: (settings: QualitySettings) => void): void {
    this.settingsChangeSubscribers.push(callback);
  }
  
  // Unsubscribe from settings changes
  unsubscribeFromSettingsChanges(callback: (settings: QualitySettings) => void): void {
    const index = this.settingsChangeSubscribers.indexOf(callback);
    if (index > -1) {
      this.settingsChangeSubscribers.splice(index, 1);
    }
  }
  
  // Notify subscribers of settings change
  private notifySettingsChange(): void {
    this.settingsChangeSubscribers.forEach(callback => {
      try {
        callback(this.currentSettings);
      } catch (error) {
        console.error('Error in settings change callback:', error);
      }
    });
  }
  
  // Get quality level name for display
  getQualityLevelName(): string {
    const level = performanceMonitoringService.getQualityLevel();
    return level.charAt(0).toUpperCase() + level.slice(1);
  }
  
  // Get quality level description
  getQualityLevelDescription(): string {
    const level = performanceMonitoringService.getQualityLevel();
    const metrics = performanceMonitoringService.getMetrics();
    
    switch (level) {
      case 'ultra':
        return `Ultra quality (${metrics.fps} FPS) - Maximum visual fidelity`;
      case 'high':
        return `High quality (${metrics.fps} FPS) - High visual fidelity`;
      case 'medium':
        return `Medium quality (${metrics.fps} FPS) - Balanced performance and visuals`;
      case 'low':
        return `Low quality (${metrics.fps} FPS) - Optimized for performance`;
      default:
        return `Unknown quality level`;
    }
  }
}

// Export singleton instance
const adaptiveQualitySystem = new AdaptiveQualitySystem();
export default adaptiveQualitySystem;