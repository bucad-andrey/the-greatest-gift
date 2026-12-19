import { Howl, Howler } from "howler";
import type { HowlOptions } from "howler";
import type { StorySceneId } from "./storyConfig";

export const BGM_BASE_VOLUME = 0.35;
export const BGM_DUCK_VOLUME = 0.18;
export const FADE_MS = 350;
export const SOUNDTRACK_PATH = "/audio/soundtrack.mp3";
export const JOY_TO_THE_WORLD_PATH = "/audio/joy-to-the-world.mp3";

const SCENE_AUDIO_PATHS: Readonly<Record<StorySceneId, string>> = {
  1: "/audio/vo-01-greeting.mp3",
  2: "/audio/vo-02-sender.mp3",
  3: "/audio/vo-03-birth.mp3",
  4: "/audio/vo-04-reason.mp3",
  5: "/audio/vo-05-perfect-gift.mp3",
  6: "/audio/vo-06-eternal-life.mp3",
  7: "/audio/vo-07-receive.mp3",
  8: "/audio/vo-08-prayer.mp3",
};

export interface PlaySceneCallbacks {
  onEnd?: () => void;
  onLoadError?: (error?: unknown) => void;
  onProgress?: (progress: number) => void;
}

export interface AudioManagerOptions {
  createHowl?: (options: HowlOptions) => Howl;
  getAudioPath?: (sceneId: StorySceneId) => string | undefined;
}

export class AudioManager {
  private bgmHowl: Howl | null = null;
  private bgmLoaded = false;
  private bgmFadeStarted = false;
  private targetBgmVolume = BGM_BASE_VOLUME;
  private bgmSessionToken = 0;

  private voHowls = new Map<StorySceneId, Howl>();
  private failedPreloads = new Set<StorySceneId>();
  private currentVoHowl: Howl | null = null;
  private activeChimes = new Set<Howl>();
  private chimePreloadHowl: Howl | null = null;
  private currentSceneId: StorySceneId | null = null;
  private currentCallbacks: PlaySceneCallbacks = {};

  private hasUnlocked = false;
  private muted = false;
  private paused = false;
  private voEnded = false;
  private voFailed = false;
  private playToken = 0;

  private readonly createHowl: (options: HowlOptions) => Howl;
  private readonly getAudioPath: (sceneId: StorySceneId) => string | undefined;

  constructor(options: AudioManagerOptions = {}) {
    this.createHowl = options.createHowl ?? ((opts) => new Howl(opts));
    this.getAudioPath =
      options.getAudioPath ?? ((sceneId) => SCENE_AUDIO_PATHS[sceneId]);
  }

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  private unlockAudioContext(): void {
    if (!this.isBrowser()) return;

    try {
      const howlerGlobal = Howler as { ctx?: AudioContext | null } | undefined;
      if (howlerGlobal?.ctx) {
        if (typeof howlerGlobal.ctx.resume === "function") {
          howlerGlobal.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx =
        window.AudioContext ||
        (
          window as unknown as {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;

      if (typeof AudioCtx === "function") {
        const ctx = new AudioCtx();
        if (typeof ctx.resume === "function") {
          ctx.resume().catch(() => {});
        }
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      }
    } catch {
      // Guarded for SSR, jsdom, or restricted browser audio environments
    }
  }

  private applyInitialBgmFade(howl: Howl, sessionToken: number): void {
    if (sessionToken !== this.bgmSessionToken) return;
    if (this.paused) {
      howl.pause();
      return;
    }
    if (!this.bgmLoaded || this.bgmFadeStarted || !howl.playing()) {
      return;
    }
    this.bgmFadeStarted = true;
    howl.fade(0, this.targetBgmVolume, FADE_MS);
  }

  private setBgmVolume(target: number): void {
    this.targetBgmVolume = target;
    if (!this.bgmHowl || !this.bgmLoaded) {
      return;
    }

    if (this.paused) {
      if (this.bgmFadeStarted) {
        this.bgmHowl.volume(target);
      }
      return;
    }

    if (!this.bgmFadeStarted) {
      this.applyInitialBgmFade(this.bgmHowl, this.bgmSessionToken);
      return;
    }

    const currentVol = this.bgmHowl.volume();
    const fromVol =
      typeof currentVol === "number" && Number.isFinite(currentVol)
        ? currentVol
        : 0;
    this.bgmHowl.fade(fromVol, target, FADE_MS);
  }

  private stopCurrentVoInternal(): void {
    if (!this.currentVoHowl) return;
    this.currentVoHowl
      .off("load")
      .off("play")
      .off("end")
      .off("loaderror")
      .off("playerror")
      .stop();
    this.currentVoHowl = null;
  }

  private preloadJoyChime(): void {
    if (!this.isBrowser() || !this.hasUnlocked || this.chimePreloadHowl) {
      return;
    }

    let preloadFailed = false;
    const howl = this.createHowl({
      src: [JOY_TO_THE_WORLD_PATH],
      preload: true,
      volume: 0,
      onloaderror: () => {
        preloadFailed = true;
        if (this.chimePreloadHowl === howl) {
          this.chimePreloadHowl = null;
        }
        howl.off().unload();
      },
    });

    if (preloadFailed) {
      howl.off().unload();
      return;
    }
    this.chimePreloadHowl = howl;
  }

  stopChimes(): void {
    for (const chime of this.activeChimes) {
      chime.off().unload();
    }
    this.activeChimes.clear();
  }

  playChime(path: string, volume = 0.75): void {
    if (!this.isBrowser()) return;
    if (!path || this.muted || this.paused) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      return;
    }

    this.stopChimes();

    let cleaned = false;
    let chimeHowl: Howl | null = null;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (chimeHowl) {
        this.activeChimes.delete(chimeHowl);
        chimeHowl.off().unload();
      }
    };

    chimeHowl = this.createHowl({
      src: [path],
      preload: true,
      volume,
      onend: cleanup,
      onloaderror: cleanup,
      onplayerror: cleanup,
    });

    if (cleaned) {
      chimeHowl.off().unload();
      return;
    }

    this.activeChimes.add(chimeHowl);
    chimeHowl.play();
  }

  unlockAndStartBgm(): void {
    if (!this.isBrowser()) return;

    this.hasUnlocked = true;
    this.targetBgmVolume = BGM_BASE_VOLUME;
    this.unlockAudioContext();
    Howler.mute(this.muted);

    if (!this.bgmHowl) {
      const sessionToken = ++this.bgmSessionToken;
      this.bgmLoaded = false;
      this.bgmFadeStarted = false;

      const howl = this.createHowl({
        src: [SOUNDTRACK_PATH],
        loop: true,
        volume: 0,
        html5: false,
        onload: () => {
          if (sessionToken !== this.bgmSessionToken) return;
          this.bgmLoaded = true;
          if (this.paused) {
            howl.pause();
            return;
          }
          this.applyInitialBgmFade(howl, sessionToken);
        },
        onplay: () => {
          if (sessionToken !== this.bgmSessionToken) return;
          if (this.paused) {
            howl.pause();
            return;
          }
          this.applyInitialBgmFade(howl, sessionToken);
        },
        onloaderror: () => {
          // Allow the story to continue cleanly even if soundtrack fails to load
        },
      });

      this.bgmHowl = howl;
      if (!this.paused) {
        howl.play();
      }
      return;
    }

    if (!this.paused && !this.bgmHowl.playing()) {
      this.bgmHowl.play();
    }
    this.setBgmVolume(BGM_BASE_VOLUME);
  }

  private readonly moments = new Map<string, Howl>();

  private moment(id: string): Howl {
    let clip = this.moments.get(id);
    if (!clip) {
      clip = this.createHowl({ src: [`/rehearsal/${id}.mp3`], preload: false });
      this.moments.set(id, clip);
    }
    return clip;
  }

  playMoment(id: string, next: string | undefined, callbacks: PlaySceneCallbacks): void {
    if (!this.isBrowser() || !this.hasUnlocked) return;
    this.stopVoice();
    const token = this.playToken;
    for (const [key, sound] of this.moments) {
      if (key !== id && key !== next) {
        sound.off().unload();
        this.moments.delete(key);
      }
    }
    const clip = this.moment(id);
    if (next && next !== id) {
      const upcoming = this.moment(next);
      if (upcoming.state() === "unloaded") {
        upcoming.off("loaderror").once("loaderror", () => {
          if (this.moments.get(next) === upcoming) {
            this.moments.delete(next);
            upcoming.off().unload();
          }
        });
        upcoming.load();
      }
    }
    if (id === "choir" || next === "choir") this.preloadJoyChime();
    this.currentVoHowl = clip;
    this.voEnded = false;
    this.voFailed = false;
    this.setBgmVolume(BGM_DUCK_VOLUME);
    const finish = (failed: boolean) => {
      if (this.playToken !== token || this.voEnded) return;
      this.voEnded = true;
      this.voFailed = failed;
      this.setBgmVolume(BGM_BASE_VOLUME);
      if (failed) {
        callbacks.onLoadError?.();
      } else {
        callbacks.onProgress?.(1);
        callbacks.onEnd?.();
      }
    };
    clip.off().once("end", () => finish(false))
      .once("loaderror", () => finish(true))
      .once("playerror", () => finish(true))
      .on("play", () => {
        if (this.paused || this.playToken !== token) clip.pause();
      });
    if (!this.paused) clip.play();
  }

  playScene(sceneId: StorySceneId, callbacks?: PlaySceneCallbacks): void {
    if (!this.isBrowser()) return;

    const token = ++this.playToken;
    this.stopCurrentVoInternal();
    this.stopChimes();

    this.currentSceneId = sceneId;
    this.currentCallbacks = callbacks ?? {};
    this.voEnded = false;
    this.voFailed = false;
    this.hasUnlocked = true;

    if (sceneId === 3 && this.hasUnlocked) {
      this.preloadJoyChime();
    }

    this.setBgmVolume(BGM_DUCK_VOLUME);

    const audioPath = this.getAudioPath(sceneId);
    if (!audioPath) {
      this.voFailed = true;
      this.voEnded = true;
      callbacks?.onLoadError?.(
        new Error(`Missing audio path for scene ${sceneId}`),
      );
      return;
    }

    if (this.failedPreloads.has(sceneId)) {
      this.failedPreloads.delete(sceneId);
      this.voHowls.delete(sceneId);
    }

    let howl = this.voHowls.get(sceneId);
    if (!howl) {
      howl = this.createHowl({
        src: [audioPath],
        preload: true,
        volume: 1,
      });
      this.voHowls.set(sceneId, howl);
    } else if (howl.playing() || howl.state() === "loaded") {
      howl.off("load").off("play").off("end").off("loaderror").off("playerror");
      howl.stop();
    }

    let errorHandled = false;
    const handleError = (_soundId: number, error: unknown) => {
      if (token !== this.playToken || errorHandled) return;
      errorHandled = true;
      if (this.voHowls.get(sceneId) === howl) {
        this.voHowls.delete(sceneId);
      }
      this.failedPreloads.add(sceneId);
      if (this.currentVoHowl === howl) {
        this.currentVoHowl = null;
      }
      this.voFailed = true;
      this.voEnded = true;
      callbacks?.onLoadError?.(error);
    };

    howl
      .off("load")
      .off("play")
      .off("end")
      .off("loaderror")
      .off("playerror")
      .on("load", () => {
        if (token !== this.playToken) return;
        if (this.paused) {
          howl.pause();
        }
      })
      .on("play", () => {
        if (token !== this.playToken) return;
        if (this.paused) {
          howl.pause();
        }
      })
      .on("end", () => {
        if (token !== this.playToken) return;
        this.voEnded = true;
        callbacks?.onProgress?.(1);
        callbacks?.onEnd?.();
      })
      .on("loaderror", handleError)
      .on("playerror", handleError);

    this.currentVoHowl = howl;

    if (!this.paused && !errorHandled) {
      howl.play();
    }

    if (sceneId < 8) {
      this.preloadScene((sceneId + 1) as StorySceneId);
    }
  }

  preloadScene(sceneId: StorySceneId): void {
    if (!this.isBrowser() || !this.hasUnlocked) return;
    if (sceneId === 3) {
      this.preloadJoyChime();
    }
    if (this.voHowls.has(sceneId) || this.failedPreloads.has(sceneId)) return;

    const audioPath = this.getAudioPath(sceneId);
    if (!audioPath) return;

    let preloadErrored = false;
    const howl = this.createHowl({
      src: [audioPath],
      preload: true,
      volume: 1,
      onloaderror: () => {
        preloadErrored = true;
        if (this.voHowls.get(sceneId) === howl) {
          this.voHowls.delete(sceneId);
        }
        this.failedPreloads.add(sceneId);
      },
    });

    if (!preloadErrored) {
      this.voHowls.set(sceneId, howl);
    }
  }

  pause(): void {
    if (!this.isBrowser()) return;

    this.paused = true;
    this.bgmHowl?.pause();
    this.currentVoHowl?.pause();
    for (const chime of this.activeChimes) {
      chime.pause();
    }
  }

  resume(): void {
    if (!this.isBrowser()) return;

    this.paused = false;

    try {
      const howlerGlobal = Howler as { ctx?: AudioContext | null } | undefined;
      if (
        howlerGlobal?.ctx &&
        howlerGlobal.ctx.state === "suspended" &&
        typeof howlerGlobal.ctx.resume === "function"
      ) {
        howlerGlobal.ctx.resume().catch(() => {});
      }
    } catch {
      // Guarded for restricted audio environments
    }

    if (this.bgmHowl) {
      if (!this.bgmHowl.playing()) {
        this.bgmHowl.play();
      }
      if (this.bgmLoaded) {
        if (!this.bgmFadeStarted) {
          this.applyInitialBgmFade(this.bgmHowl, this.bgmSessionToken);
        } else {
          const currentVol = this.bgmHowl.volume();
          if (
            typeof currentVol === "number" &&
            Number.isFinite(currentVol) &&
            currentVol !== this.targetBgmVolume
          ) {
            this.bgmHowl.fade(currentVol, this.targetBgmVolume, FADE_MS);
          }
        }
      }
    }

    if (this.currentVoHowl && !this.voEnded && !this.currentVoHowl.playing()) {
      this.currentVoHowl.play();
    }

    const isHidden =
      typeof document !== "undefined" && document.visibilityState === "hidden";
    if (!isHidden) {
      for (const chime of this.activeChimes) {
        if (!chime.playing()) {
          chime.play();
        }
      }
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.isBrowser()) return;
    Howler.mute(muted);
  }

  getVoicePositionMs(): number {
    if (!this.isBrowser() || !this.currentVoHowl) return 0;
    const seek = this.currentVoHowl.seek();
    if (typeof seek === "number" && Number.isFinite(seek) && seek >= 0) {
      return Math.round(seek * 1000);
    }
    return 0;
  }

  getVoiceDurationMs(): number {
    if (!this.isBrowser() || !this.currentVoHowl) return 0;
    const duration = this.currentVoHowl.duration();
    if (
      typeof duration === "number" &&
      Number.isFinite(duration) &&
      duration > 0
    ) {
      return Math.round(duration * 1000);
    }
    return 0;
  }

  getVoiceProgress(): number {
    if (!this.isBrowser() || !this.currentVoHowl) return 0;
    if (this.voFailed) return 0;
    if (this.voEnded) return 1;
    const pos = this.getVoicePositionMs();
    const dur = this.getVoiceDurationMs();
    if (dur > 0) {
      return Math.max(0, Math.min(1, pos / dur));
    }
    return 0;
  }

  stopVoice(): void {
    if (!this.isBrowser()) return;
    this.playToken += 1;
    this.stopCurrentVoInternal();
    this.stopChimes();
    this.voEnded = true;
    this.voFailed = false;
  }

  swellBgm(): void {
    if (!this.isBrowser()) return;
    this.stopVoice();
    this.setBgmVolume(BGM_BASE_VOLUME);
  }

  replayCurrentScene(): void {
    if (!this.isBrowser() || this.currentSceneId === null) return;
    this.stopChimes();
    this.paused = false;
    if (this.bgmHowl && !this.bgmHowl.playing()) {
      this.bgmHowl.play();
    }
    this.playScene(this.currentSceneId, this.currentCallbacks);
  }

  dispose(): void {
    this.playToken += 1;
    this.bgmSessionToken += 1;

    this.stopChimes();

    if (this.chimePreloadHowl) {
      this.chimePreloadHowl.off().unload();
      this.chimePreloadHowl = null;
    }

    if (this.bgmHowl) {
      this.bgmHowl.off().unload();
      this.bgmHowl = null;
    }

    if (this.currentVoHowl) {
      if (![...this.moments.values()].includes(this.currentVoHowl)) this.currentVoHowl.off().unload();
      this.currentVoHowl = null;
    }

    for (const howl of this.voHowls.values()) {
      howl.off().unload();
    }
    this.voHowls.clear();
    for (const clip of this.moments.values()) clip.off().unload();
    this.moments.clear();
    this.failedPreloads.clear();

    this.currentCallbacks = {};
    this.hasUnlocked = false;
    this.bgmLoaded = false;
    this.bgmFadeStarted = false;
    this.targetBgmVolume = BGM_BASE_VOLUME;
    this.paused = false;
    this.currentSceneId = null;
    this.voEnded = false;
    this.voFailed = false;
  }
}

export const audioManager = new AudioManager();
export default audioManager;
