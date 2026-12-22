// Stub for the Cloudflare-only `cloudflare:sockets` module used by Node tests.
export function connect() {
    throw new Error("cloudflare:sockets is unavailable in the Node test harness");
}
export default { connect };
