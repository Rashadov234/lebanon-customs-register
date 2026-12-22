import { useEffect, useReducer } from 'react';

/** Files already loaded, or on their way, by path. Shared by the whole app. */
const files = new Map();

export function loadJson(path, decode = (json) => json) {
  const known = files.get(path);
  if (known) return known.promise;

  const file = { value: null };
  file.promise = fetch(`${import.meta.env.BASE_URL}data/${path}`)
    .then((response) => {
      if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
      return response.json();
    })
    .then((json) => {
      file.value = decode(json);
      return file.value;
    })
    .catch((error) => {
      files.delete(path); // so that the next attempt tries again
      throw error;
    });
  files.set(path, file);
  return file.promise;
}

/**
 * Loads a data file the first time a component needs it. Returns null until it arrives.
 * Pass a null path to load nothing. `decode` must be a stable function.
 */
export function useJsonFile(path, decode) {
  const [, rerender] = useReducer((count) => count + 1, 0);
  const value = path ? (files.get(path)?.value ?? null) : null;

  useEffect(() => {
    if (!path || value) return undefined;
    let isMounted = true;
    loadJson(path, decode)
      .then(() => isMounted && rerender())
      .catch((error) => console.error(error));
    return () => {
      isMounted = false;
    };
  }, [path, value, decode]);

  return value;
}
