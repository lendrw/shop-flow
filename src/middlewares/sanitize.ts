import type { NextFunction, Request, Response } from "express";

function sanitizeValue(value: unknown): unknown {
  if (typeof value === "string") {
    return value.trim().replace(/\0/g, "");
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizeValue(item)]));
  }

  return value;
}

export function sanitizeInputs(request: Request, _response: Response, next: NextFunction) {
  request.body = sanitizeValue(request.body);
  request.query = sanitizeValue(request.query) as Request["query"];
  request.params = sanitizeValue(request.params) as Request["params"];

  next();
}
