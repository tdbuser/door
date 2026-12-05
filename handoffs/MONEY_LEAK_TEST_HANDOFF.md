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