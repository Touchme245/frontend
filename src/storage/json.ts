export function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readJsonStorage(key: string): unknown {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const rawValue = window.localStorage.getItem(key);

    if (rawValue === null) {
      return null;
    }

    const parsedValue: unknown = JSON.parse(rawValue);
    return parsedValue;
  } catch {
    // Повреждённые данные и недоступное хранилище считаются пустыми.
    return null;
  }
}

export function writeJsonStorage(key: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // В приватном режиме или при переполнении хранилища приложение продолжает работать.
  }
}
