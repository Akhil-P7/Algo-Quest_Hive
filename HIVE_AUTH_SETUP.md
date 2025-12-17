# 🔐 Hive Authentication Setup for AlgoQuest

## ✅ What's Been Implemented

Your AlgoQuest application now uses **Hive blockchain authentication** instead of traditional email/password login!

### Changes Made:

#### 1. **Backend (Server)**
- ✅ Installed `@hiveio/dhive` package
- ✅ Updated User model to store Hive usernames and profile data
- ✅ Created `/auth/verify-hive-account` endpoint to check if Hive account exists
- ✅ Created `/auth/hive-login` endpoint to verify signatures and authenticate users
- ✅ Removed email/password authentication

#### 2. **Frontend (Client)**
- ✅ Installed `@hiveio/dhive` package
- ✅ Added Hive Keychain script to `_document.js`
- ✅ Updated login page to use Hive username input
- ✅ Integrated Hive Keychain for signature-based authentication
- ✅ Updated home page to display Hive username

## 🎮 How to Use

### For Users:

1. **Install Hive Keychain Extension**
   - Chrome: https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep
   - Firefox: https://addons.mozilla.org/en-US/firefox/addon/hive-keychain/
   - Brave/Edge: Same as Chrome

2. **Create a Hive Account** (if you don't have one)
   - Visit: https://signup.hive.io
   - Or: https://hiveonboard.com

3. **Login to AlgoQuest**
   - Enter your Hive username (e.g., `yourname`)
   - Click "Login with Hive Keychain"
   - Approve the signature request in Hive Keychain popup
   - You're in! 🎉

## 🔒 How Authentication Works

1. User enters their Hive username
2. Frontend verifies the account exists on Hive blockchain
3. Hive Keychain extension prompts user to sign a message
4. Signed message is sent to backend
5. Backend verifies the signature matches the public key
6. User profile is fetched from Hive and stored/updated in MongoDB
7. JWT token is generated and sent to client
8. User is logged in!

## 🗄️ User Data Structure

```javascript
{
  hiveUsername: "string",     // Hive account name (unique)
  displayName: "string",       // Display name from Hive profile
  profileImage: "string",      // Profile image URL from Hive
  reputation: Number,          // Hive reputation score
  lastLogin: Date,             // Last login timestamp
  gameProgress: {
    level: Number,
    score: Number,
    achievements: [String]
  }
}
```

## 🚀 Running the Application

### Start Backend:
```bash
cd server
npm start
```

### Start Frontend:
```bash
cd client
npm run dev
```

## 🔧 Environment Variables

Make sure your `.env` file in the server directory has:

```
MONGO_URI="your-mongodb-connection-string"
PORT=4000
JWT_SECRET="your-secret-key"
```

## 📝 API Endpoints

### `POST /auth/verify-hive-account`
Verifies if a Hive account exists
- Body: `{ username: "string" }`
- Returns: `{ exists: boolean, account: {...} }`

### `POST /auth/hive-login`
Authenticates user with Hive Keychain signature
- Body: `{ username, signature, message, publicKey }`
- Returns: `{ token, user: {...} }`

## 🎯 Benefits of Hive Authentication

1. **No Password Storage** - More secure, no password database breaches
2. **Decentralized** - Authentication happens on Hive blockchain
3. **Existing Accounts** - Users can use their existing Hive accounts
4. **Profile Integration** - Automatic profile data from Hive
5. **Reputation System** - Built-in reputation scores from Hive

## 🐛 Troubleshooting

### "Please install Hive Keychain extension!"
- Install the extension from the links above
- Refresh the page

### "Hive account not found"
- Make sure you're entering the correct username
- Create an account at https://signup.hive.io

### "Authentication cancelled or failed"
- Try again and approve the signature request
- Make sure you're using the correct Hive account in Keychain

## 🔮 Future Enhancements

- [ ] Add Hive Signer as alternative login method
- [ ] Display user's Hive posts/content in profile
- [ ] Reward achievements as Hive NFTs
- [ ] Leaderboard with Hive reputation integration
- [ ] Social features using Hive follows/followers

---

**Developed with ❤️ for the Hive community**
