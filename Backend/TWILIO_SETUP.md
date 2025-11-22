# Twilio OTP Integration Guide

## Overview

The Anantara backend uses Twilio for sending OTP (One-Time Password) via SMS for phone number authentication.

## Configuration

### Environment Variables

Add these to your `.env` file:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=ACa42407c388c37bac4dfb65066eaae43b
TWILIO_AUTH_TOKEN=aaceb008ed8b1d4287898d644c9ad793

# Use either a Messaging Service or a From number
# Option 1: Messaging Service (Recommended for production)
TWILIO_MESSAGING_SERVICE_SID=MGxxxxxxxxxxxxxxxxxxxx

# Option 2: From Number (Alternative)
TWILIO_FROM_NUMBER=+19063656136
```

### Phone Number Format

**Important**: Phone numbers must be in E.164 format:
- ✅ Correct: `+1234567890`, `+919876543210`
- ❌ Wrong: `1234567890`, `(123) 456-7890`, `123-456-7890`

The service automatically normalizes phone numbers, but it's best to send them in E.164 format from the frontend.

## How It Works

### 1. Request OTP (`POST /api/v1/auth/request-otp`)

When a user requests an OTP with a phone number:

```json
{
  "contact_value": "+1234567890"
}
```

The backend:
1. Validates the phone number format
2. Generates a 6-digit OTP
3. Sends it via Twilio SMS
4. Stores the OTP session in MongoDB
5. Returns a session ID

### 2. Verify OTP (`POST /api/v1/auth/verify-otp`)

User verifies the OTP:

```json
{
  "session_id": "session_1234567890_abc123",
  "otp_code": "123456"
}
```

### 3. Complete Profile (`POST /api/v1/auth/complete-profile`)

For new users, complete the profile after OTP verification.

## Twilio Setup

### 1. Get Your Credentials

1. Go to [Twilio Console](https://console.twilio.com/)
2. Find your **Account SID** and **Auth Token** on the dashboard
3. Copy them to your `.env` file

### 2. Choose Messaging Method

#### Option A: Messaging Service (Recommended)

1. Go to **Messaging** → **Services** in Twilio Console
2. Create a new Messaging Service
3. Add your phone number(s) to the service
4. Copy the **Messaging Service SID** (starts with `MG`)
5. Add to `.env`: `TWILIO_MESSAGING_SERVICE_SID=MG...`

**Benefits:**
- Better deliverability
- Automatic number selection
- Better for production

#### Option B: From Number

1. Go to **Phone Numbers** → **Manage** → **Active numbers**
2. Copy your Twilio phone number (must include country code, e.g., `+19063656136`)
3. Add to `.env`: `TWILIO_FROM_NUMBER=+19063656136`

**Note**: Make sure your FROM_NUMBER doesn't have invisible characters. If you see issues, retype it manually.

### 3. Verify Phone Numbers (Development)

For trial accounts, you need to verify recipient phone numbers:

1. Go to **Phone Numbers** → **Manage** → **Verified Caller IDs**
2. Add the phone numbers you want to test with
3. Twilio will send a verification code to each number

**Production**: Once you upgrade your account, you can send to any number.

## Testing

### Test OTP Request

```bash
curl -X POST http://localhost:7000/api/v1/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"contact_value": "+1234567890"}'
```

### Check Twilio Logs

1. Go to **Monitor** → **Logs** → **Messaging** in Twilio Console
2. You'll see all SMS messages sent
3. Check delivery status and any errors

## Error Handling

The service handles common Twilio errors:

- **21211**: Invalid phone number format
- **21608**: Phone number not verified (trial account)
- **21614**: Invalid "from" phone number

All errors are returned with appropriate HTTP status codes and messages.

## Phone Number Normalization

The service automatically normalizes phone numbers:

- Removes spaces, dashes, parentheses
- Removes invisible Unicode characters
- Adds country code for US/Canada 10-digit numbers
- Validates E.164 format

**Example:**
- Input: `(123) 456-7890` → Normalized: `+11234567890`
- Input: `+1 234 567 8900` → Normalized: `+12345678900`

## OTP Message Template

The default OTP message is:

```
Your Anantara verification code is: 123456. This code will expire in 10 minutes.
```

You can customize this in `src/services/twilio.service.ts`.

## Troubleshooting

### SMS Not Received

1. **Check Twilio Logs**: Monitor → Logs → Messaging
2. **Verify Phone Number**: Make sure it's in E.164 format
3. **Trial Account**: Verify recipient numbers in Twilio Console
4. **Check Balance**: Ensure your Twilio account has credits

### "Twilio not configured" Error

- Verify all environment variables are set
- Check `.env` file is in the `backend` directory
- Restart the server after changing `.env`

### Invalid Phone Number Format

- Ensure phone numbers start with `+` and country code
- Example: `+1` for US, `+91` for India, `+44` for UK

### FROM_NUMBER Issues

If you see errors about the FROM_NUMBER:
- Remove any invisible characters
- Ensure it includes country code: `+19063656136`
- Verify the number is active in Twilio Console

## Production Considerations

1. **Upgrade Twilio Account**: Remove phone number verification limits
2. **Use Messaging Service**: Better for production
3. **Monitor Costs**: Set up billing alerts
4. **Rate Limiting**: Already implemented in the API
5. **Error Logging**: Monitor Twilio logs for delivery issues

## Cost Estimation

- **Trial Account**: Free credits for testing
- **Pay-as-you-go**: ~$0.0075 per SMS in US
- **Volume Discounts**: Available for high volume

Check [Twilio Pricing](https://www.twilio.com/sms/pricing) for your region.

## Security Best Practices

1. **Never commit `.env` file** - Already in `.gitignore`
2. **Rotate Auth Token** - Periodically update TWILIO_AUTH_TOKEN
3. **Rate Limiting** - Already implemented
4. **OTP Expiry** - OTPs expire in 10 minutes
5. **One-time Use** - OTPs can only be verified once

## Support

- [Twilio Documentation](https://www.twilio.com/docs)
- [Twilio Support](https://support.twilio.com/)
- Check server logs for detailed error messages

