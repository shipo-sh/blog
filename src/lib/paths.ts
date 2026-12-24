/** One address per page: a language's home ends with a slash, every other page does not (the Caddyfile redirects the other form). */
export const onePath = (path: string) => (/^\/([a-z]{2}\/?)?$/.test(path) ? path.replace(/([^/])$/, '$1/') : path.replace(/\/$/, ''));
