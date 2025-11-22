# MongoDB Atlas Setup Guide

This guide will help you configure MongoDB Atlas for the Anantara backend.

## Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account (or log in if you already have one)
3. Create a new organization (or use existing)

## Step 2: Create a Cluster

1. Click **"Build a Database"** or **"Create"** → **"Database"**
2. Choose **"M0 FREE"** tier (Free forever, perfect for development)
3. Select your preferred **Cloud Provider** and **Region** (choose closest to you)
4. Give your cluster a name (e.g., "anantara-cluster")
5. Click **"Create"** (takes 3-5 minutes)

## Step 3: Create Database User

1. Go to **"Database Access"** in the left sidebar
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication method
4. Enter a username (e.g., `anantara-user`)
5. Enter a strong password (save this securely!)
6. Set user privileges to **"Atlas admin"** (or create custom role)
7. Click **"Add User"**

## Step 4: Configure Network Access

1. Go to **"Network Access"** in the left sidebar
2. Click **"Add IP Address"**
3. For development, click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - ⚠️ **Note**: For production, restrict to your server IPs only
4. Click **"Confirm"**

## Step 5: Get Connection String

1. Go to **"Database"** → Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Select **"Node.js"** as driver
4. Copy the connection string (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Configure Environment Variables

1. Open your `.env` file in the `backend` directory
2. Replace the `DATABASE_URL` with your connection string:

```env
DATABASE_URL=mongodb+srv://anantara-user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/anantara?retryWrites=true&w=majority
```

**Important:**
- Replace `<username>` with your database username
- Replace `<password>` with your database password
- Replace `cluster0.xxxxx` with your actual cluster name
- Add `/anantara` before `?` to specify the database name
- Make sure to URL-encode special characters in your password

### URL Encoding Password

If your password contains special characters, encode them:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`
- `+` → `%2B`
- `=` → `%3D`

Example:
```
Password: MyP@ss#123
Encoded: MyP%40ss%23123
```

## Step 7: Install Dependencies

```bash
cd backend
npm install
```

This will install `mongoose` and `@types/mongoose`.

## Step 8: Test Connection

1. Start the server:
   ```bash
   npm run dev
   ```

2. You should see:
   ```
   ✅ MongoDB Atlas connected successfully
   ```

3. If you see connection errors, check:
   - Your connection string is correct
   - Network access allows your IP
   - Database user credentials are correct
   - Password is URL-encoded if it has special characters

## Step 9: Verify Database

1. Go to **"Database"** → **"Browse Collections"**
2. You should see your `anantara` database
3. Collections will be created automatically when you use the API:
   - `users` - User accounts
   - `otpsessions` - OTP verification sessions
   - `yantras` - Astronomical instruments
   - And more as you use the API

## Troubleshooting

### Connection Timeout
- Check your internet connection
- Verify network access allows your IP
- Try increasing timeout in `src/config/database.ts`

### Authentication Failed
- Verify username and password are correct
- Check if password is URL-encoded
- Ensure database user has proper permissions

### DNS Resolution Error
- Check your connection string format
- Verify cluster name is correct
- Try using IP address instead (not recommended for Atlas)

### SSL/TLS Error
- MongoDB Atlas requires SSL by default
- Mongoose handles this automatically
- If issues persist, check firewall settings

## Production Considerations

1. **Network Security**: Restrict IP access to your server IPs only
2. **Database User**: Create a dedicated user with minimal required permissions
3. **Connection Pooling**: Already configured in `database.ts`
4. **Monitoring**: Enable Atlas monitoring and alerts
5. **Backups**: Enable automatic backups (available in paid tiers)
6. **Environment Variables**: Use secure secret management (AWS Secrets Manager, etc.)

## Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [Connection String Options](https://docs.mongodb.com/manual/reference/connection-string/)

## Support

If you encounter issues:
1. Check MongoDB Atlas status page
2. Review connection logs in server console
3. Verify all environment variables are set correctly
4. Check MongoDB Atlas dashboard for connection attempts

