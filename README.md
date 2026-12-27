# Pause
## Run
    bun install
    bunx convex dev        # first terminal: log in, creates .env.local and convex/_generated
    bun dev                # second terminal: http://localhost:3000
If .env.local lacks NEXT_PUBLIC_CONVEX_URL, add it with your deployment URL. Press "Reset demo data" once to seed.

## Assumptions
- A random browser ID stands in for sign-in. It is NOT real authentication. reset and admin are public. Demo only.
- Screenshots are read in the browser and not stored. OCR downloads its language data on first use.
- "PDF" uses the browser print dialog.

## Not implemented yet
Full Hindi/Kannada (only the start screen, answer buttons and PIN notice), screenshot attachments, offline support,
usual-amount range (round amounts only), separate steps for confirmed genuine mistakes, dates per tracker step,
Escalated status, phone masking, editable config without redeploy.

## Review before launch (convex/config.ts and src/i18n/index.ts)
Score weights and levels, pattern threshold, 1930 and portal link, last-checked date, all step and hold-help wording.
