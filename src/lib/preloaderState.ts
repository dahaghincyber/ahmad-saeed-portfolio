type Listener = () => void;

let state: "idle" | "running" | "done" = "idle";
const listeners = new Set<Listener>();

export function startPreloader() {
  if (state === "done") return;
  state = "running";
}

export function finishPreloader() {
  if (state === "done") return;
  state = "done";
  listeners.forEach((listener) => listener());
  listeners.clear();
}

export function isPreloaderDone() {
  return state === "done";
}

export function onPreloaderDone(listener: Listener) {
  if (state === "done") {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
