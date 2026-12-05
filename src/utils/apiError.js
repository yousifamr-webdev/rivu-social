/**
 * Extract a user-facing error message from an Axios/API error response.
 * Supports Route Posts API error responses ({ success: false, message, errors })
 * as well as legacy/network error shapes.
 */
export function getApiErrorMessage(err, fallback = "Something went wrong.") {
  const data = err?.response?.data;
  if (typeof data?.message === "string" && data.message) {
    return data.message;
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.join(", ");
  }
  if (typeof data?.errors === "string" && data.errors) {
    return data.errors;
  }
  if (typeof data?.error === "string" && data.error) {
    return data.error;
  }
  if (typeof err?.message === "string" && err.message) {
    return err.message;
  }
  return fallback;
}
