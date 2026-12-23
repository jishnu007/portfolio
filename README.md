Portfolio V3

This website is made with Next.js and TypeScript, and deployed using Vercel.

```bash
npm install
npm run dev
```

Environment variables, all optional for local work:

| Name | Used for |
| --- | --- |
| `EMAIL`, `PASS` | Gmail address and app password that send the contact form |
| `POSTHOG_KEY` | PostHog project key. Visitor statistics stay off until it is set |
| `POSTHOG_HOST` | Only for EU projects: `https://eu.i.posthog.com` |

Share links like `https://jishnupavithran.in/?ref=linkedin` to see in the statistics
(`source`) where visitors came from.

Open the site once with `?stats=off` to leave your own visits out of the statistics.
