import { averageRgb, centerRegion } from '../color.js';

// ColorSource interface: start(), pause(), resume(), stop(), active, onSample, onError.
// A later sensor source can emit the same { rgb } sample without providing video.
export class CameraSource {
  constructor(video, { onSample, onError, mediaDevices = navigator.mediaDevices } = {}) {
    this.video = video;
    this.onSample = onSample;
    this.onError = onError;
    this.mediaDevices = mediaDevices;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = 40;
    this.context = this.canvas.getContext('2d', { willReadFrequently: true });
    this.stream = null;
    this.generation = 0;
    this.frame = 0;
    this.paused = false;
  }

  async start() {
    this.stop();
    const generation = this.generation;
    if (!globalThis.isSecureContext) throw new DOMException('HTTPS required', 'SecurityError');
    if (!this.mediaDevices?.getUserMedia || !this.context) throw new DOMException('Camera unsupported', 'NotSupportedError');
    let stream;
    try {
      const constraints = { audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } };
      try {
        stream = await this.mediaDevices.getUserMedia(constraints);
      } catch (error) {
        if (error.name !== 'OverconstrainedError') throw error;
        if (generation !== this.generation) return false;
        stream = await this.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' } } });
      }
      // A permission prompt may resolve after the page has been hidden/stopped.
      if (generation !== this.generation) {
        stream.getTracks().forEach(track => track.stop());
        return false;
      }
      this.stream = stream;
      this.video.srcObject = stream;
      for (const track of stream.getVideoTracks()) {
        track.addEventListener('ended', () => {
          if (generation !== this.generation) return;
          this.stop();
          this.onError?.(new DOMException('Camera ended', 'CameraEndedError'));
        });
      }
      await this.video.play();
      if (generation !== this.generation) return false;
      this.paused = false;
      this.lastRead = -Infinity;
      this.tick(generation);
      return true;
    } catch (error) {
      if (generation !== this.generation) return false;
      this.stop();
      throw error;
    }
  }

  tick(generation) {
    if (generation !== this.generation) return;
    this.frame = requestAnimationFrame(time => {
      if (generation !== this.generation) return;
      if (!this.paused && time - this.lastRead >= 120 && this.video.readyState >= 2 && this.video.videoWidth >= 40 && this.video.videoHeight >= 40) {
        try {
          const region = centerRegion(this.video.videoWidth, this.video.videoHeight);
          this.context.drawImage(this.video, region.x, region.y, region.width, region.height, 0, 0, 40, 40);
          const rgb = averageRgb(this.context.getImageData(0, 0, 40, 40).data);
          this.onSample?.({ rgb, region, videoWidth: this.video.videoWidth, videoHeight: this.video.videoHeight });
          this.lastRead = time;
        } catch (error) {
          this.stop();
          this.onError?.(error);
          return;
        }
      }
      this.tick(generation);
    });
  }

  pause() { this.paused = true; }
  resume() { this.paused = false; this.lastRead = -Infinity; }
  get active() { return this.stream !== null; }
  stop() {
    this.generation += 1;
    cancelAnimationFrame(this.frame);
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
    this.video.srcObject = null;
    // No image survives in the temporary measurement canvas.
    this.canvas.width = 40;
  }
}
