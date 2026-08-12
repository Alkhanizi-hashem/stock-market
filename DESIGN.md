# Clearing Design System

## Direction

Clearing uses a bright, approachable mobile market workspace. Strong blue navigation provides orientation, white analysis surfaces keep dense data readable, quotes retain stable rows while values move, and order tickets expose exact inputs and totals. The app avoids casino imagery, artificial urgency, neon terminal styling, and decorative financial charts.

## Color

- Canvas: `#F3F7FA` light background and `#0F1820` dark background.
- Analysis surface: `#FFFFFF` light and `#18242D` dark.
- Ink: `#17232D` light and `#F2F7FA` dark.
- Market blue: `#1688C2` light and `#4CB3E0` dark.
- Gain: `#27865E` light and `#5AC395` dark.
- Loss: `#CF4D55` light and `#F17D84` dark.
- Gain and loss always pair color with a sign, arrow, or word.

## Typography

Use the platform system family so Dynamic Type and native text behavior remain intact. Financial values use tabular numerals. Hierarchy comes from weight and scale, not tracked uppercase decoration; compact uppercase labels are reserved for statement metadata.

## Structure

- Native stack headers provide route context and back behavior.
- Four bottom-tab destinations represent sections: Market, Wallet, Activity, Account.
- Market data uses stable ruled rows rather than cards.
- Cards are reserved for grouped account-level summaries or state messages.
- Focused trade entry uses a native form sheet.

## Components

- Quote rows: sector-semantic vector mark, symbol, company, direction plus percentage, and right-aligned sell/buy prices.
- Stock workspace: historical chart with interval controls and persistent sell/buy quote actions below it.
- Market pulse: a restrained 20-segment rail and explicit live/stale label.
- Order ticket: buy/sell segmented choice, large whole-share input, exact rounded estimate, and one confirmation action.
- Historical chart: one blue line and area with visible low, high, dates, and an equivalent accessibility label.
- Empty states: direct explanation and a next action, without celebratory or gamified copy.

## Motion

Native stack, tab, and sheet transitions carry navigation. Live values update in place without flashing entire rows. Haptics confirm successful or rejected orders on iOS. Reduced-motion preferences remain respected because no custom spatial animation is required.

## Accessibility

Interactive targets are at least 44 points on iOS and intended to meet 48 dp on Android. Important data is selectable. Form controls have explicit accessible names. Gain/loss state never relies on color alone. Charts summarize range, dates, and direction for assistive technology.
