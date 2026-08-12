# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Stack

React Native with Expo and TypeScript, selected by the user. Expo Router provides native navigation. SQLite stores local application data and React Context providers implement the required Provider state-management pattern.

## Users

Students and evaluators learning or assessing real-time market data, authentication, portfolio accounting, and stock visualization on a mobile device.

## Product Purpose

The app simulates a live stock market where each account starts with $1,000,000 in fake cash. Users monitor exactly 20 stocks, inspect one year of historical prices, and buy or sell whole shares while the app maintains an accurate account-specific portfolio.

## Positioning

The product combines a visible five-updates-per-second mock market feed with deterministic local portfolio accounting, so every quote, trade, holding, and cash movement can be inspected during an audit without real financial risk.

## Operating Context

Users sign up or log in, scan a 20-symbol watchlist, open a stock to inspect live and historical data, place buy and sell orders, review holdings in a wallet, and log out before repeating the workflow with another isolated account.

## Capabilities and Constraints

- The supplied Flask service, configured locally on port 5062, is the source of market and historical data.
- The app monitors exactly 20 symbols chosen from the supplied dataset.
- Quotes refresh at least five times per second while live market surfaces are active.
- Historical data covers the prior year and supports day, week, and month slices.
- New accounts receive exactly $1,000,000.00 in simulated funds.
- Users may buy and sell whole shares, cannot overspend, and cannot sell more shares than they own.
- Authentication, sessions, balances, holdings, and trades persist on-device in SQLite and are isolated by account.
- This is an educational simulation. It does not provide real market data or financial advice.

## Brand Commitments

The user selected a calm, professional interface. The supplied screenshots are functional references for a watchlist and stock-history screen, not a binding visual identity.

## Evidence on Hand

- Mock server source and dataset: `resources/mock-stock-data-server/`
- Functional visual references: `resources/stockMarket.01.jpg` and `resources/stockMarket.02.jpg`
- No real customer claims, performance benchmarks, or production market data are available and none should be fabricated.

## Product Principles

- Make portfolio arithmetic and trade outcomes explicit and auditable.
- Keep live state visible without creating urgency or gamification.
- Prefer reliable native interactions and clear recovery states over decorative complexity.
- Preserve account isolation and local persistence across launches.
- Distinguish simulated values from real financial information at every relevant surface.

## Accessibility & Inclusion

Do not communicate gains or losses through color alone. Use accessible labels, scalable text, 44-point minimum interaction targets, reduced-motion support, and tabular numerals for financial data.
