# Brandon Cheng · Portfolio

A portfolio laid out as a bound takeout menu. Next.js (App Router), TypeScript and Tailwind, with no other runtime libraries.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` makes a production build and `npm run lint` checks the code.

## Editing

- **All copy**, including the Chinese strings, menu codes and fortunes: `content/site.ts`
- **Colors, spacing and motion**: `app/globals.css`
- **Sheets and interactions**: `components/menu/`
- **Storefront drawing**: `public/new-city.png`. The crop and the clickable door are positioned for this 1672 × 941 file, under `.storefront` in `app/globals.css`.

## Contact form email

The form sends through [Resend](https://resend.com). Copy `.env.example` to `.env.local` and fill in:

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | API key from the Resend dashboard |
| `CONTACT_TO_EMAIL` | yes | Where orders are delivered. Stays on the server. |
| `CONTACT_FROM_EMAIL` | no | Sender, such as `Portfolio <hello@yourdomain.com>`. The domain must be verified in Resend. |

Without `CONTACT_FROM_EMAIL`, mail comes from Resend's test sender, which only delivers to the email on your own Resend account. Set the same variables in your host's settings when you deploy, and restart the dev server after changing them locally.

If the two required variables are missing, the form offers a pre-filled `mailto:` link to `links.email` in `content/site.ts`. If that is still a placeholder, it points to LinkedIn.

The form has a honeypot field but no rate limit. If it attracts spam, add a limit at your host.

## Placeholders to fill in

All in `content/site.ts`. To list what's left:

```bash
grep -nE '"[^"]*\[[^]]+\]' content/site.ts
```

- [ ] `links.email`: public email address
- [ ] `links.resume`: add `public/resume.pdf`, then set this to `/resume.pdf`. Until then resume links lead to the order form.
- [ ] `cover.openTag`: confirm "Summer 2027" and remove the brackets
- [ ] `about.rows`: graduation year, languages, focus, coursework
- [ ] `projects.items`: Chameleon's "problem I hit"
- [ ] `projects.items`: projects two, three and four (name, date, description, tools, ticket)
- [ ] `projects.items`: real menu codes in place of C1, C2, L4 and L7
- [ ] `contact.details`: phone number and "Since" year
- [ ] `fortunes`: eight placeholder fortunes to keep or replace
- [ ] Chinese wording to check with family: 关于, 经历, 项目, 联系, 谢谢惠顾
