export interface ContentOperation {
  op: "set" | "remove";
  path: string;
  value?: unknown;
}

const blockedKeys = new Set(["__proto__", "prototype", "constructor"]);

function toSegments(path: string): (string | number)[] {
  return path
    .split(".")
    .filter(Boolean)
    .map((segment) => (/^\d+$/.test(segment) ? Number(segment) : segment));
}

function assertSafe(segments: (string | number)[]) {
  if (segments.some((segment) => typeof segment === "string" && blockedKeys.has(segment))) {
    throw new Error("Unsafe content path");
  }
}

export function getByPath<T = unknown>(source: unknown, path: string): T | undefined {
  const segments = toSegments(path);
  assertSafe(segments);

  let current: unknown = source;

  for (const segment of segments) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string | number, unknown>)[segment];
  }

  return current as T;
}

export function setByPath<T>(source: T, path: string, value: unknown): T {
  const segments = toSegments(path);
  assertSafe(segments);

  if (segments.length === 0) return value as T;

  const clone = Array.isArray(source)
    ? ([...source] as unknown as Record<string | number, unknown>)
    : ({ ...(source as object) } as Record<string | number, unknown>);

  let cursor = clone;

  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index];
    const nextSegment = segments[index + 1];
    const existing = cursor[segment];
    const next =
      existing !== null && typeof existing === "object"
        ? existing
        : typeof nextSegment === "number"
          ? []
          : {};

    const nextClone = Array.isArray(next)
      ? ([...next] as unknown as Record<string | number, unknown>)
      : ({ ...(next as object) } as Record<string | number, unknown>);

    cursor[segment] = nextClone;
    cursor = nextClone;
  }

  cursor[segments[segments.length - 1]] = value;

  return clone as T;
}

export function removeByPath<T>(source: T, path: string): T {
  const segments = toSegments(path);
  assertSafe(segments);

  if (segments.length === 0) return source;

  const clone = Array.isArray(source)
    ? ([...source] as unknown as Record<string | number, unknown>)
    : ({ ...(source as object) } as Record<string | number, unknown>);

  let cursor = clone;

  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index];
    const existing = cursor[segment];

    if (existing === null || typeof existing !== "object") return source;

    const nextClone = Array.isArray(existing)
      ? ([...existing] as unknown as Record<string | number, unknown>)
      : ({ ...(existing as object) } as Record<string | number, unknown>);

    cursor[segment] = nextClone;
    cursor = nextClone;
  }

  const last = segments[segments.length - 1];

  if (Array.isArray(cursor)) {
    cursor.splice(Number(last), 1);
  } else {
    delete cursor[last];
  }

  return clone as T;
}

export function applyOperations<T>(source: T, operations: ContentOperation[]): T {
  return operations.reduce<T>((current, operation) => {
    if (!operation || typeof operation.path !== "string") return current;

    if (operation.op === "remove") return removeByPath(current, operation.path);

    if (operation.op === "set") return setByPath(current, operation.path, operation.value);

    return current;
  }, source);
}
