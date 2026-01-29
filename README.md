# Listing Customer Mobile (Expo SDK 54)

This is the customer-facing React Native app (Expo).

## 1) Configure URLs + Stripe publishable key
Edit `src/config.ts`:

- Real phone: use your PC LAN IP, e.g. `http://192.168.1.50:5000`
- Android emulator: `http://10.0.2.2:5000`

Set `STRIPE_PUBLISHABLE_KEY=pk_test_...`.

## 2) Install (Windows CMD)
**Important:** use Expo to pin native deps for SDK 54.

```cmd
rmdir /s /q node_modules
del package-lock.json
npm cache clean --force

npm i --legacy-peer-deps
npx expo install react-native-safe-area-context react-native-screens
```

## 3) Run
```cmd
npx expo start
```

Flow:
Categories -> Products -> Product Details -> Basket -> Checkout -> Tracking
