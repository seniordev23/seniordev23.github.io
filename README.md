# ChengGong Li — Netlify portfolio

This branch contains the full Next.js App Router site with Tailwind CSS, shadcn/ui components, Supabase, Gmail and GA4. The main branch remains a separate static GitHub Pages portfolio. Edits in the dashboard affect this Next.js site only.

## Deploy

1. In Netlify, import the GitHub repository **seniordev23/seniordev23.github.io** and set the production branch to **netlify**. Keep the base directory at the root. The build command and Next.js output are in netlify.toml. Use the managed [Next.js adapter](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/). Do not use a static export or drag-and-drop deployment.
2. Select **chenggong** for the site name if available. Set SITE_URL to the actual HTTPS origin, without a trailing slash. The default canonical address is https://chenggong.netlify.app. The name is not reserved by this code.
3. Configure the variables in .env.example using Netlify’s environment settings. Expose NEXT_PUBLIC_* to the build. Mark all credentials as secret, keep them server-side and restrict them to trusted production contexts. Redeploy after changes. Never commit environment files, Google credentials or service account JSON.
4. Locally use Node 22.14+ or 24, npm ci, npm test, npm run build and npm start. Use npm run dev during development. With no configuration the public site uses bundled content, enquiries open email drafts, analytics stays off and the dashboard stays locked.

## Supabase

1. Create a Supabase project and run supabase/setup.sql in its SQL editor. The script installs the content, enquiries, replies and rate limit tables, a restricted function and a public image bucket. Public images can be viewed by anyone. Upload only approved portfolio images. Do not upload client data.
2. In Supabase Authentication, turn off public registration and create a confirmed owner email/password user. Set OWNER_USER_ID to the exact user UUID. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY from the project settings. The secret key must **never** have a NEXT_PUBLIC_ prefix.
3. Open /dashboard and sign in. The first Save changes creates the shared content document. Each save publishes edits across the editor tabs. New testimonials stay hidden until marked for publication. Removing an image reference does not erase the Storage file. Use the Storage console to remove unused uploads.
4. Submit a test enquiry. Check the inbox and refresh status. Deleting an enquiry deletes its reply history. Existing messages in the previous hosted database are not imported. Do not retire the old site before exporting any records you need.

## Gmail

1. In a Google Cloud project, enable the Gmail API. Configure the OAuth consent screen, include the sending account as a test user when applicable, and create a Desktop app OAuth client. Download its JSON **outside the project**.
2. Run `node scripts/authorize-gmail.mjs "PATH-TO-DESKTOP-CLIENT.json"` on your own machine. Open the printed Google URL locally, then grant only the Gmail send permission with the intended account. The loopback listener expires after five minutes. For ongoing use, review Google's [OAuth token expiration rules](https://developers.google.com/identity/protocols/oauth2#expiration), particularly for apps in testing.
3. Transfer GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GMAIL_REFRESH_TOKEN from the ignored .env.gmail.local to Netlify. Set GMAIL_ADDRESS to the exact sending account. Remove the local file after transferring it. Redeploy. No Google password or app password is needed.
4. Under Enquiries, review the existing recipient and confirm each send. Send via Gmail uses the [Gmail API](https://developers.google.com/workspace/gmail/api/guides/sending). Open Gmail draft is a manual fallback. Replies from recipients arrive in Gmail. The dashboard does not read the mailbox. A Sent entry records API acceptance, not inbox placement. Check Gmail Sent before retrying an unconfirmed message.
5. Use individualized replies to actual requests. For a Workspace domain, configure SPF, DKIM and DMARC through the domain administrator and follow [Google’s sender guidelines](https://support.google.com/a/answer/81126). For @gmail.com, Google manages domain authentication. Test delivery to mailboxes you control.

## Google Analytics

Create a GA4 web stream for your actual hostname and set NEXT_PUBLIC_GA_ID to its G- measurement ID. Visitors can allow or decline analytics. Global Privacy Control and Do Not Track disable tracking. Enable Google Analytics Data API, give a service account Viewer access to the GA4 property and set GA_PROPERTY_ID (numeric), GA_CLIENT_EMAIL and GA_PRIVATE_KEY. Use the service account key including its PEM header and footer. Escaped newlines are supported. See [Google’s reporting setup](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart-client-libraries). Reports cover consenting traffic and can be delayed.

## Verify after connecting

Confirm anonymous requests to /api/manage return 403, test a non-owner login, upload a sample image, edit an SEO field, and check a published service in a signed-out browser. Test a reply to your own enquiry. Verify traffic in GA4 Realtime, then compare processed reports with the dashboard.
