import {useEffect, useRef, useState} from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const {outcome} = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export function useWakeLock(enabled: boolean) {
  const [supported, setSupported] = useState(false);
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    const isSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
    setSupported(isSupported);
    if (!isSupported) return;

    let cancelled = false;

    const acquire = async () => {
      if (!enabled || cancelled || document.visibilityState !== 'visible') return;
      try {
        if (sentinelRef.current && !sentinelRef.current.released) return;
        sentinelRef.current = await navigator.wakeLock.request('screen');
      } catch {
        // WakeLock can fail silently if battery saver is active or tab not focused
      }
    };

    const release = async () => {
      if (sentinelRef.current && !sentinelRef.current.released) {
        try {
          await sentinelRef.current.release();
        } catch {
          // Ignore release errors
        }
        sentinelRef.current = null;
      }
    };

    if (enabled) {
      acquire();
    } else {
      release();
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && enabled) {
        acquire();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      release();
    };
  }, [enabled]);

  return {supported};
}

/**
 * Protects against accidental page reload, tab close, or browser back swipe during an active game.
 */
export function useReloadProtection(isProtected: boolean, onBackAttempt?: () => void) {
  const onBackRef = useRef(onBackAttempt);
  onBackRef.current = onBackAttempt;

  useEffect(() => {
    if (!isProtected) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    // Push a single guard history state so mobile swipe-back opens our safe Exit modal instead of leaving
    const guardState = {ozvuchkaGuard: true};
    try {
      if (!window.history.state?.ozvuchkaGuard) {
        window.history.pushState(guardState, '');
      }
    } catch {
      // Ignore in restricted sandbox frames
    }

    const handlePopState = () => {
      try {
        window.history.pushState(guardState, '');
      } catch {
        // Ignore
      }
      onBackRef.current?.();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isProtected]);
}
