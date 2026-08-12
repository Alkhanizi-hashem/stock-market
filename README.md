# Clearing

Clearing is a professional React Native stock-market simulator built with Expo. Every local account starts with **$1,000,000.00** in simulated funds and can monitor, buy, hold, and sell 20 stocks supplied by the bundled mock market server.

The supported targets are iOS and Android. Web is intentionally excluded because local account persistence relies on the native Expo SQLite and SecureStore implementations.

The project targets **Expo SDK 54** and runs in the SDK 54 release of Expo Go on iPhone.

## Architecture

- **Provider pattern:** `AuthProvider`, `MarketProvider`, and `PortfolioProvider` isolate session, real-time feed, and portfolio state.
- **SQLite persistence:** users, holdings, balances, and an immutable trade ledger persist on-device and are scoped by user ID.
- **Secure sessions:** native session IDs use Expo SecureStore. Passwords are salted and SHA-256 hashed before SQLite storage.
- **Atomic trading:** cash, holdings, average cost, and ledger records update in one exclusive database transaction.
- **Cent-based accounting:** all stored money uses integer cents; live quotes are rounded once at execution.
- **Real-time feed:** all 20 symbols are polled on a 200 ms cadence while the app is active, targeting five quote refreshes per second. Actual completed refreshes depend on local server latency.

## Monitored Stocks

`JPM`, `WMT`, `IBM`, `JNJ`, `CVX`, `PEP`, `MCD`, `CAT`, `HON`, `ABT`, `PFE`, `BAC`, `WFC`, `ADM`, `NEE`, `DUK`, `UNP`, `HPQ`, `MO`, and `TRV`.

All 20 symbols exist in `resources/mock-stock-data-server/sample-stocks.zip`.

## Run the mock server

The supplied archive is gzip-compressed despite its `.zip` extension. The original Makefile's `tar xf` command handles it correctly.

```sh
cd resources/mock-stock-data-server
make run
```

Without Docker:

```sh
cd resources/mock-stock-data-server
tar xf sample-stocks.zip
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The server listens on `http://localhost:5062` when started through `npm run server`. The app server uses port `8082` to avoid common local port conflicts.

## Configure a device

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_STOCK_API_URL` to an address the device can reach:

- iOS simulator: `http://localhost:5062`
- Android emulator: `http://10.0.2.2:5062`
- Physical device: `http://<your-computer-LAN-IP>:5062`

## Run the app

```sh
npm install
npm run server
# In another terminal:
npm start
```

Then press `i` for iOS, `a` for Android, or scan the Expo Go QR code.

For a physical iPhone, keep the Mac and iPhone on the same Wi-Fi network and use:

```sh
npm start -- --clear
```

Expo Go must be able to reach both the Metro URL shown in the terminal and the `EXPO_PUBLIC_STOCK_API_URL` configured with your Mac's LAN IP.

## Verify

```sh
npm test -- --runInBand
npm run typecheck
npm run lint
```

## Audit walkthrough

1. Sign up and confirm the wallet starts at `$1,000,000.00`.
2. Verify the Market tab lists exactly 20 symbols and displays `LIVE` ticks.
3. Open a symbol to view one year of history in daily, weekly, and monthly slices.
4. Buy 100 shares and verify exact cash, wallet quantity, and Activity ledger values.
5. Repeat with four additional stocks.
6. Use `Sell all shares` for each position and confirm positions disappear and proceeds return to cash.
7. Log out, create another account, and confirm the new account has isolated holdings and a fresh `$1,000,000.00` balance.

This app is an educational simulation and does not provide real market data or financial advice.
