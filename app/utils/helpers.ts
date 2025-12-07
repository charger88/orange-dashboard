export function deepMerge<T extends object, U extends object>(target: T, source: U): T & U {
  const result = Array.isArray(target) ? [...target] : { ...target };

  for (const key in source) {
    const srcVal = source[key];
    const tgtVal = (target as Record<string, unknown>)[key];

    if (
      srcVal &&
      typeof srcVal === "object" &&
      !Array.isArray(srcVal)
    ) {
      (result as Record<string, unknown>)[key] = deepMerge(tgtVal ?? {}, srcVal);
    } else {
      (result as Record<string, unknown>)[key] = srcVal;
    }
  }

  return result as T & U;
}

export function saveFile(name: string, data: BlobPart, type: string = 'plain/text', asURL: boolean = false) {
  const file = new Blob([data], {type});
  const url = URL.createObjectURL(file);
  if (asURL) return url;
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 0);
}