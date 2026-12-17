# Vietatelier website concept

Bilingual product showcase for wall art, following the supplied VIET ATELIER identity. Built with Next.js, TypeScript, and reusable React components. Playwright tests use Page Object Model classes under `tests/pages`, with selectors/actions kept separate from assertions in `tests/*.spec.ts`.

See [docs/viet-atelier-brand-guide.md](./docs/viet-atelier-brand-guide.md) for the approved working brand story, slogan, palette, persona, tone, asset guidance, and notes reconciling the consumer and hospitality audiences. The guide was distilled from the identity and customer files supplied in `C:\Users\Admin\Downloads\VA NHẬN DIỆN THƯƠNG HIỆU`.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Validate

```bash
npm run build
npm run test:e2e
```

## Content and integration notes

- Vietnamese pages are at `/`, English ones at `/en`. Page titles and descriptions are in `src/lib/metadata.ts`, contact details in `src/lib/company.ts`, common questions in `src/lib/faq.ts`.
- Set `SITE_URL` to the public address before building: the sitemap, page addresses and shared pictures use it.
- Products live in `src/lib/products.ts`. Each has option groups (size, colour, ...) and a list of variants; only listed variants can be requested.
- To add a colour: add a value to the `color` group, add the variants that are really made, and tag its photos with `when: { color: "..." }`. The selector appears on its own once a group has two values.
- Product images are in `public/images/products`, muted clips in `public/videos`. Room scenes are labelled as illustrative settings, not delivered projects.
- News is written at `/admin` (password: `ADMIN_PASSWORD` in `.env.local`) and appears without a rebuild. Posts are saved as JSON in `content/news`, uploads in `content/news/media`. See `content/news/HUONG-DAN.md`.
- Vercel's disk is read-only, so saving is refused there. Either write locally and commit `content/news`, or connect a storage service in `src/lib/news.ts`.
- `document_images/` holds internal source files, including cost sheets. It is git-ignored and must stay out of `public`.
- The quotation form sends submissions through the server-side Resend API after email delivery is configured. Add `RESEND_API_KEY`, `QUOTATION_TO_EMAIL`, and `QUOTATION_FROM_EMAIL` to the Vercel project's Production environment variables. The sender domain must be verified with Resend. Never expose the API key in client-side code or commit it to Git.
- Each enquiry is also sent to Zalo through a Zalo Bot when `ZALO_BOT_TOKEN` and `ZALO_CHAT_ID` are set. Create the bot in Zalo ("Zalo Bot Manager"), put its token in `.env.local`, run `npm run zalo:chat-id` and write to the bot to get the id. Every person who should be notified does the same. Set both in Vercel too. The visitor sees a success message when at least one channel delivers; failures are in the server log.
- No catalogue PDF was provided, so this template does not claim to offer a catalogue download.
- Add approved brand assets, product metadata, real project photography, a catalogue PDF, the quotation recipient/workflow, and hosting configuration before production.
