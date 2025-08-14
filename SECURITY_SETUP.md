# Security Setup Guide

## 🔐 Secure Configuration for Development

This project requires sensitive credentials that **MUST NOT** be committed to version control.

### Required Credentials

#### 1. Firebase Service Account Key
- **File**: `server/loi-checker-firebase-adminsdk-*.json`  
- **Purpose**: Firebase authentication and Firestore access
- **How to get**: Firebase Console → Project Settings → Service Accounts → Generate new private key

#### 2. Environment Variables  
- **File**: `server/.env`
- **Template**: Use `server/.env.example` as reference
- **Required variables**:
  - `GOOGLE_APPLICATION_CREDENTIALS` - Path to Firebase service account JSON
  - `GOOGLE_VISION_API_KEY` - Google Cloud Vision API key
  - `GEMINI_API_KEY` - Google Gemini API key
  - `FIREBASE_STORAGE_BUCKET` - Firebase storage bucket name

### Setup Steps

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd my-vision-app
   ```

2. **Copy environment template**:
   ```bash
   cp server/.env.example server/.env
   ```

3. **Download Firebase credentials**:
   - Go to Firebase Console → Your Project → Settings → Service Accounts
   - Click "Generate new private key" 
   - Save as `server/loi-checker-firebase-adminsdk-[random-id].json`

4. **Update .env file**:
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=./loi-checker-firebase-adminsdk-[your-id].json
   GOOGLE_VISION_API_KEY=your_actual_api_key
   # ... update all other values
   ```

5. **Install dependencies**:
   ```bash
   npm install
   cd server && npm install
   ```

### Security Checklist

- ✅ `.env` files are in `.gitignore`
- ✅ Firebase JSON keys are in `.gitignore`  
- ✅ Service account keys are in `.gitignore`
- ✅ Upload directories are in `.gitignore`
- ✅ No credentials in source code
- ✅ Template `.env.example` provided

### Files That Should NEVER Be Committed

```
server/.env
server/*.env
*firebase-adminsdk*.json  
*service-account*.json
server/uploads/
server/contracts/ 
```

### Production Deployment

For production deployment:
- Use environment variables instead of `.env` files
- Store credentials in your cloud provider's secret management
- Never commit production credentials to git

## 🚨 Emergency Response

If credentials were accidentally committed:
1. **Immediately rotate all exposed keys**
2. **Remove from git history**: `git filter-branch` or BFG Repo-Cleaner
3. **Force push to overwrite remote history**
4. **Update all environments with new credentials**