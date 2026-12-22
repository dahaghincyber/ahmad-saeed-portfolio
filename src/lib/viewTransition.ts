type RouterLike = {
  push: (href: string) => void;
};

type ViewTransition = {
  finished: Promise<void>;
  ready: Promise<void>;
  updateCallbackDone: Promise<void>;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (
    callback: () => void | Promise<void>,
  ) => ViewTransition;
};

let transitioning = false;

export function notifyRouteChanged() {
  // Kept for compatibility; synchronous startViewTransition handles route commit directly.
}

export function canUseViewTransition() {
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const doc = document as ViewTransitionDocument;
  return typeof doc.startViewTransition === "function";
}

export function navigateWithTransition(router: RouterLike, href: string) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    router.push(href);
    return;
  }

  const doc = document as ViewTransitionDocument;

  if (transitioning || !canUseViewTransition() || !doc.startViewTransition) {
    router.push(href);
    return;
  }

  transitioning = true;
  try {
    const transition = doc.startViewTransition(() => {
      router.push(href);
    });
    const release = () => {
      transitioning = false;
    };
    transition.updateCallbackDone.catch(() => {});
    transition.ready.catch(() => {});
    transition.finished.then(release, release);
    window.setTimeout(release, 1500);
  } catch {
    transitioning = false;
    router.push(href);
  }
}
