export const BASE_URL = "/assets";

export const getAssetUrl = (path) => {
  if (!path) return "";

  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith("/assets/")
    ? path.replace(/^\/assets\//, "")
    : path.replace(/^\/+/, "");

  return `${BASE_URL}/${normalizedPath}`;
};
