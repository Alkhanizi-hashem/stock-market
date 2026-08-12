# Clearing

Clearing is an educational stock-market simulator built with React Native and Expo. Each local account begins with $1,000,000.00 in simulated cash and can monitor, buy, hold, and sell 20 stocks using prices from the bundled mock market service.

The application is intended for simulation and demonstration only. It does not use real-time exchange data, execute real trades, or provide financial advice.

## Features

- Local sign-up, login, session restoration, and account isolation
- A fixed 20-symbol market watchlist with buy and sell quotes
- Foreground quote polling every 200 ms, subject to server response time
- One year of historical prices with daily, weekly, and monthly chart slices
- Whole-share buy and sell orders with buying-power and ownership validation
- Persistent cash balances, holdings, average cost, and cost basis
- An activity ledger showing up to the 50 most recent execution prices, quantities, and totals
- Wallet, activity, account, stock-detail, and order-ticket screens
- Automatic light and dark appearance through the device color scheme

The monitored symbols are `JPM`, `WMT`, `IBM`, `JNJ`, `CVX`, `PEP`, `MCD`, `CAT`, `HON`, `ABT`, `PFE`, `BAC`, `WFC`, `ADM`, `NEE`, `DUK`, `UNP`, `HPQ`, `MO`, and `TRV`.

## Tech Stack

- Expo SDK 54, React Native 0.81, React 19, and TypeScript
- Expo Router for stack, tab, and form-sheet navigation
- Expo SQLite for local users, balances, holdings, and trades
- Expo SecureStore for the active native session identifier
- Expo Crypto for salted password hashing
- React Context providers for authentication, market, and portfolio state
- React Native SVG for historical price charts
- Flask, pandas, and NumPy for the bundled mock market API
- Jest for domain tests

## Project Structure

```text
src/
|-- app/             Expo Router screens and route layouts
|-- components/      Reusable market, chart, and empty-state UI
|-- constants/       The monitored stock catalog and logo mappings
|-- domain/          Quote, trading, and history transformations
|-- providers/       Authentication, market-feed, and portfolio state
|-- services/        SQLite persistence and mock API client
|-- theme/           Light and dark color tokens
`-- utils/           Display formatting helpers
resources/
`-- mock-stock-data-server/  Flask service and bundled historical CSV archive
```

### Implementation Notes

- Money is stored as integer cents. A live quote is rounded once before a trade is recorded.
- Cash, holdings, cost basis, and the trade ledger are updated in one exclusive SQLite transaction.
- Passwords are salted and SHA-256 hashed before being stored in the local database.
- Quote requests for all 20 symbols run together. Stale responses cannot overwrite a newer completed poll.
- Polling pauses while the app is in the background and resumes when it becomes active.

## Getting Started

### Prerequisites

- Node.js and npm
- An iOS simulator, Android emulator, or physical device with an Expo SDK 54-compatible Expo Go client
- Python 3 for the local market service, or Docker and Make for the containerized alternative

### Install Dependencies

From the repository root:

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r resources/mock-stock-data-server/requirements.txt
```

### Configure the Market URL

```sh
cp .env.example .env
```

Set `EXPO_PUBLIC_STOCK_API_URL` to the address that the selected target can reach. The `npm run server` command uses port `5062`.

| Target | Value |
| --- | --- |
| iOS simulator | `http://localhost:5062` |
| Android emulator | `http://10.0.2.2:5062` |
| Physical device | `http://<COMPUTER_LAN_IP>:5062` |

Restart Expo after changing the environment file. A physical device must be on the same network as the development computer and able to reach both Metro and the market service.

### Run the App

Start the mock market service:

```sh
npm run server
```

In a second terminal, start Expo on port `8082`:

```sh
npm start
```

Press `i` for iOS, press `a` for Android, or scan the Expo Go QR code. To clear Metro's cache, use `npm start -- --clear`.

The mock server can instead run in Docker:

```sh
make -C resources/mock-stock-data-server run
```

Both server options expose the API on port `5062`. The Python service can read `sample-stocks.zip` directly; manual extraction is not required.

## Usage

1. Create a local account or sign in to an existing one.
2. Open a row in the Market tab to inspect its live quote and price history.
3. Choose Buy or Sell, enter a whole number of shares, and submit the order.
4. Review open positions and buying power in Wallet.
5. Reconcile completed orders in Activity.
6. Use Account to inspect connection status or log out.

## Quality Checks

```sh
npm test -- --runInBand
npm run typecheck
npm run lint
```
