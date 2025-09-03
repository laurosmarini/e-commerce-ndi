// Performance monitoring service
import { PerformanceObserver, performance } from 'perf_hooks';

// Performance metrics
export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsage: number;
  cpuUsage: number;
  renderTime: number;
  loadTime: number;
  qualityLevel: number; // 1-4 (Low, Medium, High, Ultra)
}

// Performance threshold
export interface PerformanceThreshold {
  fps: number;
  memoryMB: number;
  cpuPercent: number;
}

// Quality level
export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

// Performance monitoring service
class PerformanceMonitoringService {
  private metrics: PerformanceMetrics = {
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    cpuUsage: 0,
    renderTime: 0,
    loadTime: 0,
    qualityLevel: 4 // Ultra
  };
  
  private thresholds: { [key in QualityLevel]: PerformanceThreshold } = {
    low: { fps: 30, memoryMB: 500, cpuPercent: 80 },
    medium: { fps: 45, memoryMB: 750, cpuPercent: 60 },
    high: { fps: 55, memoryMB: 1000, cpuPercent: 40 },
    ultra: { fps: 60, memoryMB: 2000, cpuPercent: 20 }
  };
  
  private qualityLevel: QualityLevel = 'ultra';
  private frameCount: number = 0;
  private lastFrameTime: number = 0;
  private fpsUpdateInterval: NodeJS.Timeout | null = null;
  
  constructor() {
    this.startFPSMonitoring();
  }
  
  // Start FPS monitoring
  private startFPSMonitoring(): void {
    this.lastFrameTime = performance.now();
    
    const updateFPS = () => {
      const now = performance.now();
      const delta = now - this.lastFrameTime;
      
      this.frameCount++;
      
      // Update FPS every second
      if (delta >= 1000) {
        this.metrics.fps = Math.round((this.frameCount * 1000) / delta);
        this.metrics.frameTime = delta / this.frameCount;
        this.frameCount = 0;
        this.lastFrameTime = now;
        
        // Update quality level based on performance
        this.updateQualityLevel();
      }
      
      // Continue monitoring
      requestAnimationFrame(updateFPS);
    };
    
    // Start monitoring
    requestAnimationFrame(updateFPS);
  }
  
  // Update quality level based on performance metrics
  private updateQualityLevel(): void {
    const currentThreshold = this.thresholds[this.qualityLevel];
    
    // Check if we need to downgrade quality
    if (this.metrics.fps < currentThreshold.fps * 0.8) {
      this.downgradeQuality();
    }
    // Check if we can upgrade quality
    else if (this.qualityLevel !== 'ultra' && this.metrics.fps > currentThreshold.fps * 1.2) {
      this.upgradeQuality();
    }
  }
  
  // Downgrade quality level
  private downgradeQuality(): void {
    switch (this.qualityLevel) {
      case 'ultra':
        this.qualityLevel = 'high';
        break;
      case 'high':
        this.qualityLevel = 'medium';
        break;
      case 'medium':
        this.qualityLevel = 'low';
        break;
      default:
        // Already at lowest quality
        return;
    }
    
    this.metrics.qualityLevel = this.getQualityLevelNumber();
    console.log(`Quality downgraded to ${this.qualityLevel}`);
    
    // Notify subscribers of quality change
    this.notifyQualityChange();
  }
  
  // Upgrade quality level
  private upgradeQuality(): void {
    switch (this.qualityLevel) {
      case 'low':
        this.qualityLevel = 'medium';
        break;
      case 'medium':
        this.qualityLevel = 'high';
        break;
      case 'high':
        this.qualityLevel = 'ultra';
        break;
      default:
        // Already at highest quality
        return;
    }
    
    this.metrics.qualityLevel = this.getQualityLevelNumber();
    console.log(`Quality upgraded to ${this.qualityLevel}`);
    
    // Notify subscribers of quality change
    this.notifyQualityChange();
  }
  
  // Get quality level as number (1-4)
  private getQualityLevelNumber(): number {
    switch (this.qualityLevel) {
      case 'low': return 1;
      case 'medium': return 2;
      case 'high': return 3;
      case 'ultra': return 4;
      default: return 4;
    }
  }
  
  // Update memory usage
  updateMemoryUsage(usageMB: number): void {
    this.metrics.memoryUsage = usageMB;
  }
  
  // Update CPU usage
  updateCPUUsage(usagePercent: number): void {
    this.metrics.cpuUsage = usagePercent;
  }
  
  // Update render time
  updateRenderTime(timeMs: number): void {
    this.metrics.renderTime = timeMs;
  }
  
  // Update load time
  updateLoadTime(timeMs: number): void {
    this.metrics.loadTime = timeMs;
  }
  
  // Get current performance metrics
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }
  
  // Get current quality level
  getQualityLevel(): QualityLevel {
    return this.qualityLevel;
  }
  
  // Set quality level manually
  setQualityLevel(level: QualityLevel): void {
    this.qualityLevel = level;
    this.metrics.qualityLevel = this.getQualityLevelNumber();
    this.notifyQualityChange();
  }
  
  // Reset metrics
  reset(): void {
    this.metrics = {
      fps: 60,
      frameTime: 16.67,
      memoryUsage: 0,
      cpuUsage: 0,
      renderTime: 0,
      loadTime: 0,
      qualityLevel: 4
    };
    this.qualityLevel = 'ultra';
  }
  
  // Subscriptions for quality level changes
  private qualityChangeSubscribers: ((level: QualityLevel) => void)[] = [];
  
  // Subscribe to quality level changes
  subscribeToQualityChanges(callback: (level: QualityLevel) => void): void {
    this.qualityChangeSubscribers.push(callback);
  }
  
  // Unsubscribe from quality level changes
  unsubscribeFromQualityChanges(callback: (level: QualityLevel) => void): void {
    const index = this.qualityChangeSubscribers.indexOf(callback);
    if (index > -1) {
      this.qualityChangeSubscribers.splice(index, 1);
    }
  }
  
  // Notify subscribers of quality level change
  private notifyQualityChange(): void {
    this.qualityChangeSubscribers.forEach(callback => {
      try {
        callback(this.qualityLevel);
      } catch (error) {
        console.error('Error in quality change callback:', error);
      }
    });
  }
  
  // Check if device is low-end
  isLowEndDevice(): boolean {
    return this.qualityLevel === 'low' || this.metrics.memoryUsage > 1000;
  }
  
  // Check if device is high-end
  isHighEndDevice(): boolean {
    return this.qualityLevel === 'ultra' && this.metrics.fps >= 55;
  }
}

// Export singleton instance
const performanceMonitoringService = new PerformanceMonitoringService();
export default performanceMonitoringService;