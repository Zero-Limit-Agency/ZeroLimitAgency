export const TV_HOST = "tv.zerolimit.agency";

export function isTvHost(request) {
  return request.headers.get("host")?.toLowerCase().split(":")[0] === TV_HOST;
}
