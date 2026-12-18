---
'@modelcontextprotocol/server': minor
'@modelcontextprotocol/hono': minor
---

`createMcpHonoApp` accepts a `bodyTimeoutMs` option that bounds how long its JSON body-parsing middleware waits for a request body to arrive. A body still incomplete when it expires is answered `408` with `Connection: close`, and the request is not dispatched. It is off by default, so behavior is unchanged unless you set it; the value must be a positive number of milliseconds. `readRequestBody` takes an optional `AbortSignal` as its third argument: when it aborts before the body has fully arrived, the body stream is cancelled and the read rejects with the signal's reason.
