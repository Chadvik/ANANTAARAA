# Panorama CSP Fix - Troubleshooting Guide

## Current Configuration

The backend is configured with multiple layers to remove CSP headers:

1. ✅ Helmet configured with `contentSecurityPolicy: false`
2. ✅ Middleware to remove CSP headers for `/panorama` routes
3. ✅ CSP removal in static file serving `setHeaders` callback
4. ✅ CSP removal in explicit route handler

## If You're Still Getting CSP Errors

### Step 1: Restart the Server
```bash
# Stop the server (Ctrl+C)
cd Backend
npm run dev
```

### Step 2: Clear Browser Cache
The browser might be caching the old CSP headers. Try:

1. **Hard Refresh**: 
   - Windows/Linux: `Ctrl + Shift + R` or `Ctrl + F5`
   - Mac: `Cmd + Shift + R`

2. **Clear Cache**:
   - Open DevTools (F12)
   - Right-click the refresh button
   - Select "Empty Cache and Hard Reload"

3. **Use Incognito/Private Mode**:
   - This bypasses cache completely
   - Test: `http://localhost:7000/panorama/index.html`

### Step 3: Verify Headers
Check if CSP headers are actually being sent:

1. Open DevTools (F12)
2. Go to Network tab
3. Reload the page
4. Click on `index.html` request
5. Check Response Headers
6. Look for `Content-Security-Policy` header

**If you see CSP header**: The removal isn't working - check server logs
**If you DON'T see CSP header**: The removal is working, but browser cache might be the issue

### Step 4: Test Endpoint
Visit: `http://localhost:7000/panorama/test-headers`

This will show you if CSP is being set in the response.

## Alternative: Disable Helmet Entirely for Panorama

If CSP is still being set, you can completely bypass Helmet for panorama routes:

```typescript
// In app.ts, replace Helmet usage with:
app.use((req: Request, res: Response, next: NextFunction) => {
  // Skip Helmet for panorama routes
  if (req.path.startsWith('/panorama')) {
    return next();
  }
  // Apply Helmet for other routes
  helmet()(req, res, next);
});
```

## Check Server Logs

When you start the server, you should see:
```
📁 Panorama files path: C:\Users\HP\Music\ANANTAARAA\Backend\public\panorama
📁 Panorama index.html exists: true
```

If you don't see these, the path might be wrong.

## Final Solution: Edit HTML File

If all else fails, you can modify the panorama HTML file to remove CSP meta tags (if any exist):

1. Open: `Backend/public/panorama/index.html`
2. Search for `<meta http-equiv="Content-Security-Policy"`
3. Remove or comment out any CSP meta tags

## Still Not Working?

1. Check browser console for exact error message
2. Check Network tab for response headers
3. Verify server is actually restarted
4. Try accessing from a different browser
5. Check if there are any proxy/CDN adding CSP headers

