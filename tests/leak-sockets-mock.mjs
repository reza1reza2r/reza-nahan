// Configurable `cloudflare:sockets` stub used by tests/leak-check.mjs.
// The test installs `globalThis.__LEAK_CONNECT_FACTORY__` to create fake sockets.
export function connect(options) {
    const factory = globalThis.__LEAK_CONNECT_FACTORY__;
    if (typeof factory !== "function") {
        throw new Error("mock connect factory not installed");
    }
    return factory(options || {});
}

export default { connect };
