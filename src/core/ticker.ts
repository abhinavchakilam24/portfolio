import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export type TickerListener = (timeSec: number, deltaMs: number) => void;

class UnifiedTicker {
  private lenis: Lenis | null = null;
  private listeners = new Set<TickerListener>();
  private started = false;
  private rafCallback: ((time: number) => void) | null = null;

  init(reducedMotion: boolean): void {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    // Never hijack native touch scrolling on mobile/coarse pointers or under reduced motion.
    if (isFinePointer && !reducedMotion) {
      this.lenis = new Lenis({
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1,
      });
      this.lenis.on('scroll', ScrollTrigger.update);
    }

    this.rafCallback = (time: number) => {
      if (document.hidden) return;
      if (this.lenis) {
        this.lenis.raf(time * 1000);
      }
      const deltaMs = gsap.ticker.deltaRatio(60) * (1000 / 60);
      this.listeners.forEach((cb) => cb(time, deltaMs));
    };

    gsap.ticker.add(this.rafCallback);
    gsap.ticker.lagSmoothing(0);
  }

  subscribe(listener: TickerListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  scrollToTop(immediate = false): void {
    if (this.lenis) {
      this.lenis.scrollTo(0, { immediate });
      return;
    }
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
  }

  scrollToElement(el: HTMLElement | null, immediate = false): void {
    if (!el) return;
    if (this.lenis) {
      this.lenis.scrollTo(el, { offset: -30, immediate });
      return;
    }
    el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
  }

  destroy(): void {
    if (this.rafCallback) {
      gsap.ticker.remove(this.rafCallback);
      this.rafCallback = null;
    }
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
    this.listeners.clear();
    this.started = false;
  }
}

export const unifiedTicker = new UnifiedTicker();
