import { useCallback, useEffect, useRef, useState } from 'react';

// Opt-in ("Load the whole video before playing"): the file is fetched into
// memory and played from a blob: URL, so a slow connection waits once at the
// start instead of stopping several times.

// Above this size the video plays the usual way: the whole file sits in memory.
export const MAX_FULL_DOWNLOAD_BYTES = 100 * 1024 * 1024;

export class TooLargeError extends Error {}

export interface DownloadProgress {
  loaded: number;
  // Undefined when the server does not say how big the file is
  total?: number;
}

export async function downloadVideo(
  src: string,
  {
    signal,
    onProgress,
    maxBytes = MAX_FULL_DOWNLOAD_BYTES,
  }: {
    signal: AbortSignal;
    onProgress: (progress: DownloadProgress) => void;
    maxBytes?: number;
  },
): Promise<Blob> {
  const response = await fetch(src, { signal, credentials: 'omit' });

  if (!response.ok || !response.body) {
    throw new Error(`Unexpected response: ${response.status}`);
  }

  const total = Number(response.headers.get('content-length')) || undefined;
  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let loaded = 0;

  if (total && total > maxBytes) {
    await reader.cancel();
    throw new TooLargeError();
  }

  for (;;) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    chunks.push(value);
    loaded += value.byteLength;

    if (loaded > maxBytes) {
      await reader.cancel();
      throw new TooLargeError();
    }

    onProgress({ loaded, total });
  }

  return new Blob(chunks, {
    type: response.headers.get('content-type') ?? 'video/mp4',
  });
}

type State =
  | { status: 'idle' }
  | { status: 'loading'; progress: DownloadProgress }
  | { status: 'ready'; url: string }
  // Too large, blocked or failed: the player goes back to the original URL
  | { status: 'direct' };

export function useFullDownload(src: string, enabled: boolean) {
  const [state, setState] = useState<State>({ status: 'idle' });
  const controllerRef = useRef<AbortController | null>(null);
  const urlRef = useRef<string | null>(null);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;

    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    reset();
    setState({ status: 'idle' });
  }, [reset]);

  const start = useCallback(() => {
    if (controllerRef.current) {
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ status: 'loading', progress: { loaded: 0 } });

    let shownPercent = -1;

    const run = async () => {
      try {
        const blob = await downloadVideo(src, {
          signal: controller.signal,
          onProgress: (progress) => {
            // One render per percent (or per MB when the size is unknown)
            const step = progress.total
              ? Math.floor((progress.loaded / progress.total) * 100)
              : Math.floor(progress.loaded / 1e6);

            if (step !== shownPercent && !controller.signal.aborted) {
              shownPercent = step;
              setState({ status: 'loading', progress });
            }
          },
        });

        if (!controller.signal.aborted) {
          urlRef.current = URL.createObjectURL(blob);
          setState({ status: 'ready', url: urlRef.current });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'direct' });
        }
      }
    };

    void run();
  }, [src]);

  // Another video, or the player went away: drop the download and the memory
  useEffect(() => cancel, [src, cancel]);

  return {
    // The video must not start before the download ends
    pending: enabled && (state.status === 'idle' || state.status === 'loading'),
    progress: state.status === 'loading' ? state.progress : null,
    settled: state.status === 'ready' || state.status === 'direct',
    playableSrc: state.status === 'ready' ? state.url : src,
    start,
    cancel,
  };
}
