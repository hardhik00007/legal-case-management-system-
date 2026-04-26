/**
 * Human-readable message from Axios/fetch errors (network, CORS, API JSON).
 * @param {unknown} err
 * @param {string} [fallback]
 */
export function getErrorMessage(err, fallback = "Something went wrong.") {
  if (!err) return fallback;

  const code =
    typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null && "message" in err && typeof err.message === "string"
        ? err.message
        : "";

  const isAxios = typeof err === "object" && err !== null && "isAxiosError" in err && err.isAxiosError;
  const noResponse =
    isAxios &&
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    err.response === undefined;

  if (
    code === "ERR_NETWORK" ||
    code === "ECONNABORTED" ||
    msg === "Network Error" ||
    (noResponse && !msg.includes("status code"))
  ) {
    return (
      "Cannot reach the API. Start the backend: from the project root run `node server.js`. " +
      "Start the client with `cd client && npm run dev` and use that URL. " +
      "Do not set VITE_API_URL in client/.env for local dev (Vite proxies /api to port 3000)."
    );
  }

  if (typeof err === "object" && err !== null && "response" in err) {
    const res = err.response;
    if (res && res.data !== undefined) {
      const data = res.data;
      if (typeof data === "string" && data.trim()) return data.trim();
      if (data && typeof data === "object" && typeof data.message === "string" && data.message) {
        return data.message;
      }
    }
  }

  if (msg) return msg;
  return fallback;
}
