# MONEY LEAK TEST — HANDOFF
Date: 2026-12-05
Owner: tdbuser
Status: MVP committed; live deployment and payment onboarding not yet verified.

## Goal
Test a zero-budget, international, shareable micro-product. No income or virality is assumed.

## Product decision
- Name: MONEY LEAK TEST
- Hook: “Where is your money disappearing?”
- Core utility: estimate monthly avoidable spending and its annual equivalent.
- Audience: global, mobile-first, English MVP.
- Viral loop: copy/share a personal result with the tool URL.
- Privacy: calculations run in the browser; no account, server, analytics, or data collection.
- Price hypothesis for a later paid add-on: $1.99 for a practical 30-day money reset plan. Not enabled; no checkout URL or verified seller payout account yet.
- Financial disclaimer: estimate only, not financial advice.

## Files
- `money-leak-test/index.html` — standalone MVP added to the existing `door` repository.
- Public URL expected if GitHub Pages deployment is active: https://tdbuser.github.io/door/money-leak-test/
- Existing project files were not changed.

## Current commit
`3197e80727b88887330a414ec25c9ed00610c2b0`

## Payment research (2026-12-05)
- Gumroad's official payout help page lists Uzbekistan for local bank payouts in UZS with a 343,000 UZS minimum payout threshold. It also says payout requires completing Payments Settings and identity/residence verification. This is not confirmation that this owner's account is approved.
- No checkout is configured. Do not display a fake purchase button or claim payments are working.
- Next: owner must register/sign in to Gumroad, inspect Payments Settings for Uzbekistan, complete any required KYC personally, and confirm bank payout details. Do not bypass country, identity, or banking checks.
- Official reference: https://gumroad.com/help/article/13-getting-paid

## MVP features
- Currency selector (common global currencies plus UZS).
- Five monthly spending inputs.
- Calculates entered monthly total and annual equivalent.
- Copy/share result.
- Responsive dark-green/gold layout.
- No external libraries or paid services.

## QA still required
1. Open the public URL on iPhone Safari and desktop.
2. Test zero input validation and several amounts/currencies.
3. Test Copy and Share on iOS Safari and desktop.
4. Confirm GitHub Pages has deployed the new path.
5. Fix any defects additively; preserve all existing repository projects.

## Distribution experiment
Do not spam or buy ads. Create a few short demonstrations showing a sample calculation, ask viewers to compare their result, and measure actual visits, completed calculations, shares, checkout clicks, purchases, refunds, and payout. Do not treat views or clicks as revenue.

## Next step
Verify the live page and test on iPhone. Then set up the lawful payment checkout only after the owner's seller account and payout route are confirmed.

## UX and internationalization update — 2026-12-07

- Updated `money-leak-test/index.html` additively; original calculator purpose, five input categories, browser-only calculation, copy/share, and no-account/no-tracking model are preserved.
- Added language selection with browser-language detection and 12 interface languages: English, Uzbek (Latin), Russian, Spanish, Portuguese, French, German, Turkish, Arabic (RTL), Hindi, Chinese (Simplified), and Indonesian.
- Expanded the currency selector to 47 currencies/currency options, including UZS and common currencies across the Americas, Europe, Africa, Asia, and the Middle East. Currency formatting uses the browser's Intl.NumberFormat; this is display formatting only, not currency conversion or live exchange rates.
- Added weekly/monthly input period. Weekly values are annualized using 52 weeks; monthly values using 12 months.
- UX changes: clearer labels and examples, privacy and time indicators, better mobile layout, accessible labels/focus states, inline validation, result explanation, restart action, and an expandable “how it works” explanation.
- No external APIs, analytics, accounts, storage, payment services, or paid tools were added.
- Commit: `673f014d7ba7eb016c91e0136290424f85ab8c81`.
- Verification performed: fetched committed file from GitHub; inline JavaScript compiled successfully in the V8 runtime; confirmed 12 language dictionaries, 47 currency options, five original input IDs, and weekly calculation branch. This is a syntax/structure check, not a full interactive browser/device QA.
- Still required: open the updated public GitHub Pages URL on iPhone Safari and desktop; test language switching, Arabic RTL, numeric entry, currency display, weekly/monthly calculation, copy/share, and reset. Confirm the published deployment has refreshed.
- Scope limitation: the interface now supports 12 languages, not every language in the world; 47 currency options are not a complete ISO currency catalogue. No exchange-rate conversion is provided.
- Payment checkout remains disabled and no revenue is claimed.

- Follow-up commit `78cca3b611acbb880600692cd399e074a47e63f1` adds automatic currency preselection from the browser's region where recognized (for example, `uz-UZ` selects UZS). The user can always change it manually. Inline JavaScript syntax was rechecked after this change.
