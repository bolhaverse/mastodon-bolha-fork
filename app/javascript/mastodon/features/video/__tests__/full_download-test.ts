import { downloadVideo, TooLargeError } from '../full_download';

const respond = (chunks: number[], headers: Record<string, string> = {}) => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((size) => {
        controller.enqueue(new Uint8Array(size));
      });
      controller.close();
    },
  });

  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(body, { headers })),
  );
};

const signal = new AbortController().signal;

describe('downloadVideo', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the whole file and reports the progress', async () => {
    respond([40, 60], {
      'content-length': '100',
      'content-type': 'video/webm',
    });
    const onProgress = vi.fn();

    const blob = await downloadVideo('/a.webm', { signal, onProgress });

    expect(blob.size).toBe(100);
    expect(blob.type).toBe('video/webm');
    expect(onProgress.mock.calls).toEqual([
      [{ loaded: 40, total: 100 }],
      [{ loaded: 100, total: 100 }],
    ]);
  });

  it('refuses a file above the limit before downloading it', async () => {
    respond([10], { 'content-length': '101' });
    const onProgress = vi.fn();

    await expect(
      downloadVideo('/a.mp4', { signal, onProgress, maxBytes: 100 }),
    ).rejects.toBeInstanceOf(TooLargeError);
    expect(onProgress).not.toHaveBeenCalled();
  });

  it('stops at the limit when the server does not say the size', async () => {
    respond([60, 60]);

    await expect(
      downloadVideo('/a.mp4', { signal, onProgress: vi.fn(), maxBytes: 100 }),
    ).rejects.toBeInstanceOf(TooLargeError);
  });

  it('fails on an error response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('no', { status: 404 })),
    );

    await expect(
      downloadVideo('/a.mp4', { signal, onProgress: vi.fn() }),
    ).rejects.toThrow('404');
  });
});
