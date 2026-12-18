import { describe, expect, it } from 'vitest';

import { readRequestBody } from '../../src/server/requestBody';

describe('readRequestBody', () => {
    it('rejects with the signal reason and cancels the body when the signal aborts mid-read', async () => {
        let cancelled: unknown;
        const stalled = new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(new TextEncoder().encode('{'));
            },
            cancel(reason) {
                cancelled = reason;
            }
        });
        const request = new Request('http://localhost/mcp', { method: 'POST', body: stalled, duplex: 'half' } as RequestInit);
        const controller = new AbortController();
        const reason = new Error('deadline');

        const read = readRequestBody(request, undefined, controller.signal);
        setTimeout(() => controller.abort(reason), 10);

        await expect(read).rejects.toBe(reason);
        expect(cancelled).toBe(reason);
    });

    it('reads the whole body when the signal does not abort', async () => {
        const request = new Request('http://localhost/mcp', { method: 'POST', body: '{"a":1}' });
        await expect(readRequestBody(request, undefined, new AbortController().signal)).resolves.toEqual({
            tooLarge: false,
            text: '{"a":1}'
        });
    });
});
