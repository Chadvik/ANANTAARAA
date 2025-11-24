# Panorama Hosting - Quick Start Guide

## 🚀 Quick Setup (3 Steps)

### Step 1: Copy Panorama Files

**Windows (PowerShell):**
```powershell
cd Backend
.\copy-panorama-files.ps1
```

**Linux/Mac:**
```bash
cd Backend
chmod +x copy-panorama-files.sh
./copy-panorama-files.sh
```

**Manual Copy:**
- Copy `shanku_app/yantra-app/public/panorama/` → `Backend/public/panorama/`

### Step 2: Start Backend Server

```bash
cd Backend
npm run dev
```

### Step 3: Test

Open in browser: **http://localhost:7000/panorama/index.html**

---

## 📱 Use in Flutter App

```dart
// In your Flutter screen
final panoramaUrl = 'http://YOUR_SERVER_IP:7000/panorama/index.html';

_controller = WebViewController()
  ..setJavaScriptMode(JavaScriptMode.unrestricted)
  ..loadRequest(Uri.parse(panoramaUrl));
```

**Replace `YOUR_SERVER_IP` with:**
- `localhost` for emulator
- Your computer's IP (e.g., `192.168.1.100`) for physical device
- Your production server URL for production

---

## 🔧 Common Issues

| Issue | Solution |
|-------|----------|
| Black screen | Check all files copied, verify paths |
| CORS error | Check CORS config in `Backend/src/app.ts` |
| 404 errors | Verify files in `Backend/public/panorama/` |
| Slow loading | Use CDN in production, enable compression |

---

## 📚 Full Documentation

See `PANORAMA_HOSTING_SETUP.md` for complete details.

