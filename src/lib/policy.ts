export const SESSION_COOKIE = "floodai_admin_session";
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  return (
    !!origin &&
    origin === url.protocol + "//" + (request.headers.get("host") || url.host)
  );
}
export function allowedBackend(method: string, path: string): boolean {
  if (
    path
      .split("/")
      .some(
        (part) =>
          !part ||
          part === "." ||
          part === ".." ||
          part.includes("%") ||
          part.includes("\\"),
      )
  )
    return false;
  const id = "[1-9][0-9]*",
    code = "[a-z0-9]+(?:_[a-z0-9]+)*";
  const collections = "(areas|basins|branches|stations|sources|metrics)";
  const assignment = "admin/areas/" + id + "/moderators";
  const routes: Record<string, RegExp[]> = {
    GET: [
      /^admin\/moderation\/(queue|history)$/,
      /^admin\/moderation\/queue\/assessed$/,
      /^admin\/content-reports(?:\/history)?$/,
      new RegExp("^admin/catalog/" + collections + "$"),
      /^admin\/catalog\/actions$/,
      new RegExp("^admin/users(?:/" + id + ")?$"),
      new RegExp("^" + assignment + "$"),
      /^river-basins$/,
      new RegExp("^river-basins/" + code + "(?:/flow-summary)?$"),
      /^forecast-locations$/,
      new RegExp("^forecast-locations/" + code + "$"),
      new RegExp("^flow-forecasts/" + code + "$"),
      new RegExp("^posts/" + id + "/media/" + id + "$"),
    ],
    POST: [
      new RegExp("^admin/(posts|comments)/" + id + "/(approve|reject|hide)$"),
      new RegExp("^admin/content-reports/" + id + "/resolve$"),
      /^admin\/moderation\/assess$/,
      new RegExp("^admin/catalog/" + collections + "$"),
    ],
    PUT: [
      new RegExp("^admin/catalog/" + collections + "/" + id + "$"),
      new RegExp("^admin/catalog/areas/" + id + "/weather-location$"),
      new RegExp("^admin/catalog/stations/" + id + "/hydrology-links$"),
      new RegExp("^" + assignment + "/" + id + "$"),
    ],
    PATCH: [new RegExp("^admin/users/" + id + "/status$")],
    DELETE: [new RegExp("^" + assignment + "/" + id + "$")],
  };
  return routes[method]?.some((r) => r.test(path)) ?? false;
}
export function safeReference(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    url.username = "";
    url.password = "";
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}
