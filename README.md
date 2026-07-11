# expo-router `baseUrl` ignored in development

Minimal reproduction: with `experiments.baseUrl` set, expo-router generates
**different URLs in development vs. the exported site**. `Link` hrefs (and
`router.push`, deep-link state) include the base URL in production output but
silently drop it in development, because the fork's `appendBaseUrl` /
`stripBaseUrl` are hard-disabled when `NODE_ENV === 'development'`:

```js
// expo-router/src/fork/getPathFromState-forks.ts (same in @57.0.4 build output)
export function appendBaseUrl(path, baseUrl = process.env.EXPO_BASE_URL) {
  if (process.env.NODE_ENV !== 'development') {
    if (baseUrl) { /* … */ }
  }
  return path;
}
```

So there is no supported way to run the web **dev server** behind the base
path the app is configured for — the shape used by anyone embedding the Expo
web app in a larger site (reverse proxy, Next.js rewrite, in-process mount).

## Repro

```sh
npm install

# Production: anchors include the base URL
npx expo export --platform web
grep -o 'href="[^"]*"' dist/index.html          # → href="/embed/about" ✅

# Development: the same anchor drops it
npx expo start --web --port 8081                # terminal 1 (dev server)
curl -s http://localhost:8081/ | grep -o 'href="[^"]*"'   # → href="/about" ❌
```

To see why this matters, mount the dev server under the base path (the same
shape as any reverse proxy / rewrite / in-process embed):

```sh
node proxy.js                                   # terminal 2: serves Metro at /embed
open http://localhost:8082/embed                # renders fine…
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8082/about   # → 404
```

Clicking the Home page's link navigates to `/about` — outside the mount
point — and 404s, while the exported site under the same proxy works.

Platform: web. Package manager: npm. No third-party libraries.

## Expected

Dev and prod generate the same URLs — or at least an opt-in to apply
`baseUrl` in development (we currently patch `expo-router` to add an
`EXPO_PUBLIC_USE_BASE_URL` escape hatch; auto-applying whenever
`EXPO_BASE_URL` is set would also work since the plain `npx expo start`
case simply leaves it unset).
