import { ApiError } from "./apiError";

export function parseIdParam(value: unknown, label = "ID"): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ApiError(400, `Invalid ${label}: must be a positive integer`);
  }
  return num;
}
