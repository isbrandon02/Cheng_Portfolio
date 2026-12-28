# Brandon Cheng · Portfolio

A one-page portfolio drawn with a single line that runs from the name, through each job's city, to the next stop. Next.js (App Router), TypeScript and Tailwind, with no other runtime libraries.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` makes a production build and `npm run lint` checks the code.

## Editing

- **All copy**: `content/site.ts`
- **Colors, spacing and motion**: `app/globals.css`
- **Drawings** (Duke Chapel, New York, San Jose): `components/site/Sketch.tsx`
- **The desk** (click the MacBook to shut it, the lamp to switch it off): `components/site/Desk.tsx`
- **The line**: `components/site/InkLine.tsx`. It runs along the bottom of every element marked `data-ground` and stops at `data-line-end`.
- **Pages**: each `.screen` in `app/page.tsx` is one page that scrolling locks onto.
- **Resume**: replace `public/Brandon_Cheng_Resume.pdf` with the new file under the same name.
- **The short version** (right of the name): `components/site/Intro.tsx`
- **Experience slider**: `components/site/Experience.tsx`

To add a job, add it to the top of `jobs` (newest first) in `content/site.ts`, add its `id` to the `Job` type, and add a drawing under the same `id` in `Sketch.tsx`.

## Contact form email

The form sends through [Resend](https://resend.com). Copy `.env.example` to `.env.local` and fill in:

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | API key from the Resend dashboard |
| `CONTACT_TO_EMAIL` | yes | Where messages are delivered. Stays on the server. |
| `CONTACT_FROM_EMAIL` | no | Sender, such as `Portfolio <hello@yourdomain.com>`. The domain must be verified in Resend. |

Without `CONTACT_FROM_EMAIL`, mail comes from Resend's test sender, which only delivers to the email on your own Resend account. Set the same variables in your host's settings when you deploy, and restart the dev server after changing them locally.

If the two required variables are missing, the form offers a pre-filled `mailto:` link to `links.email` in `content/site.ts`. If that is still a placeholder, it points to LinkedIn.

The form has a honeypot field but no rate limit. If it attracts spam, add a limit at your host.

## Placeholders to fill in

All in `content/site.ts`. To list what's left:

```bash
grep -nE '"[^"]*\[[^]]+\]' content/site.ts
```

- [ ] `links.email`: public email address. Until then the email link is hidden.
- [ ] `projects`: a problem you hit on the CPU
- [ ] `next`: confirm "Summer 2027" and remove the brackets
