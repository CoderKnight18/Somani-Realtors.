# Somani Realtors

[View the client demo](https://coderknight18.github.io/Somani-Realtors./)

## Four interactive AI demos

Try “Rent a 2 BHK in New Town under ₹30,000” in AI Smart Search or Ask Somani. Follow up in chat with “with a gym”. In AI Property Match, choose Rent, New Town and two bedrooms to see how each score is calculated. Select Compare on two properties and open Analyse with AI to change the ranking priority.

These are English-language, rule-based simulations that use the local catalogue. The search recognises common property terms, one locality and a budget in rupees, thousands, lakh or crore. Review the interpreted filters before searching. The comparison avoids comparing monthly rent directly with purchase prices. No external AI provider receives queries.

## Static build for GitHub Pages

The source is on main. The published files are on gh-pages. To regenerate the static export in PowerShell, use the following commands and publish the contents of out including .nojekyll.

```powershell
$env:STATIC_DEMO='1'
$env:NEXT_PUBLIC_BASE_PATH='/Somani-Realtors.'
$env:NEXT_PUBLIC_SITE_URL='https://coderknight18.github.io'
npm.cmd run build
```

Use a fresh shell for normal development.

A local Next.js demo for exploring fictional Kolkata properties. Built with TypeScript, Tailwind CSS, Motion for React and Lucide. Fonts and images are served from the project. No API key, database or messaging service is required.

## Run locally

Tested with Node 24 and npm 11. In this folder, use `npm.cmd ci` on a fresh checkout. Dependencies are already installed in this workspace.

```powershell
npm.cmd run dev -- --hostname 127.0.0.1
```

Open [the local site](http://127.0.0.1:3000). If the preview is already running, use it or stop that server first. For a separate dev instance add `--port 3001`. For production mode, build with `npm.cmd run build` and run `npm.cmd run start -- --hostname 127.0.0.1`. Use `npm` in place of `npm.cmd` on macOS and Linux.

## Check the project

Run the commands sequentially. Next regenerates route types during the build.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1
```

With the server running, open a second terminal in this folder and run `npm.cmd run test:e2e`. Playwright uses installed Microsoft Edge by default. To use a different test URL set `TEST_URL`. Set `PW_BROWSER_CHANNEL` for another installed Chromium channel. The layout test refreshes the images in [screenshots](./screenshots/).

## Try it

- Choose Rent, New Town and 2 BHK, then open Maple Court. Save it and reload to check the wishlist. Recently viewed homes appear there too.
- Use the results sidebar or phone filter sheet. Filter and sort selections are encoded in the URL. Buy includes available purchase listings and new projects. New Projects narrows that set to projects.
- Compare up to three homes in the current session. Click a gallery photo, then use the arrow keys, thumbnails or a swipe. Escape closes the gallery.
- Open a purchase listing to edit the illustrative EMI inputs. The calculator uses a fixed annual rate over whole years and reports interest and principal separately.
- Preview an enquiry or a proposed visit with fictional information. Time slots are sample choices in Kolkata time for the next 30 days, starting tomorrow. No booking, lead submission, outbound message or personal data storage is implemented. Only saved and recently viewed property IDs use local storage.

## Replace before release

1. Update the brand configuration in [lib/data.ts](./lib/data.ts), including approved contact and social links. Set `NEXT_PUBLIC_SITE_URL` to the approved site origin before building. Replace [the provisional logo](./public/arch.svg) if supplied and check social previews. Search indexing is disabled in [app/layout.tsx](./app/layout.tsx) for this demo.
2. Replace all listings, floor plans, nearby facilities, prices and sample availability with reviewed inventory. Keep the stable IDs and unique slugs. Replace the static catalogue with a data service if needed. The query logic is in [lib/search.ts](./lib/search.ts).
3. Supply authorised images and replace or remove sample testimonials in [components/home.tsx](./components/home.tsx). See [image provenance and ImageGen prompts](./IMAGES.md), [stock photo links](./UNSPLASH.md) and [neighbourhood credits](./lib/credits.ts).
4. Review the draft privacy, terms and disclaimer pages in [app/[info]/page.tsx](./app/%5Binfo%5D/page.tsx). Confirm business disclosures, eligibility for publication, data handling and consent requirements.
5. Connect approved enquiry and scheduling services with server validation, abuse prevention, accurate availability and delivery handling before accepting real details. Replace all preview messages only after testing the integrations.
6. Check the real device sharing flow, touch behaviour and accessibility across supported devices. The automated native-share test uses a browser stub so that nothing is sent.

## Design basis

The composition follows the written brief with a custom nested arch and illustrative imagery.
