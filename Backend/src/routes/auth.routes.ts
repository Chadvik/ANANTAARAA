import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/auth.controller';
import { validateRequest } from '../middlewares/validation';

/**
 * Authentication Routes
 * OTP-based authentication flow (3 steps) + Admin Login
 * Compatible with both Web and Mobile clients
 */

const router = Router();
const authController = new AuthController();

/**
 * @swagger
 * /auth/request-otp:
 *   post:
 *     summary: Request OTP (Step 1)
 *     description: |
 *       Sends an OTP to the user's contact method (phone or email).
 *       
 *       Quick Reference for Frontend Developers:
 *       
 *       RECOMMENDED - Send phone number with country code in E.164 format:
 *       {"contact_value": "+919201910701"}
 *       
 *       Alternative - Send phone number with separate country_code field:
 *       {"contact_value": "9201910701", "country_code": "91"}
 *       
 *       Alternative - Send phone number without country code (auto-detected):
 *       {"contact_value": "9201910701"}
 *       
 *       For Email:
 *       {"contact_value": "user@example.com"}
 *       
 *       For Phone Numbers:
 *       - OTP is sent via SMS using Twilio
 *       - Phone numbers are automatically normalized to E.164 format (e.g., +919201910701)
 *       - You can send phone numbers in multiple formats (see examples below)
 *       - Country code can be included in contact_value or provided separately in country_code field
 *       - If country code is not provided, the system will auto-detect based on number patterns:
 *         - 10-digit numbers starting with 6-9 → Assumed to be Indian (+91)
 *         - 10-digit numbers starting with 2-5 → Assumed to be US/Canada (+1)
 *       
 *       For Email:
 *       - OTP is logged to console (email service can be integrated later)
 *       - Use standard email format: user@example.com
 *       
 *       Works for both Web and Mobile clients.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contact_value
 *             properties:
 *               contact_value:
 *                 oneOf:
 *                   - type: string
 *                   - type: number
 *                 description: "[REQUIRED] Phone number or email address. For Phone Numbers: Can be sent as string or number, can include country code with + prefix (e.g., +919201910701), can include country code without + prefix (e.g., 919201910701), or can be just the number without country code (e.g., 9201910701) - will use country_code field or auto-detect. For Email: Must be valid email format (e.g., user@example.com)"
 *                 examples:
 *                   - "+919201910701"  # [RECOMMENDED] Full E.164 format with country code
 *                   - "9201910701"     # Alternative: Without country code (will auto-detect)
 *                   - "919201910701"   # Alternative: With country code but no + prefix
 *                   - 9201910701       # Alternative: As number type
 *                   - "user@example.com" # For email addresses
 *               country_code:
 *                 type: string
 *                 description: "[OPTIONAL] Country code for phone numbers. Only used when contact_value is a phone number without country code. Can be provided with or without + prefix (e.g., 91 or +91). If not provided and contact_value doesn't have country code, system will auto-detect. Examples: 91 (India), +91 (India), 1 (US/Canada), +1 (US/Canada)"
 *                 example: "91"
 *           examples:
 *             phone_with_plus_prefix:
 *               summary: "[RECOMMENDED] Phone with country code in E.164 format"
 *               description: "This is the recommended format! Send the phone number with country code and + prefix directly in contact_value. This is the most explicit and reliable format. Example: {\"contact_value\": \"+919201910701\"}"
 *               value:
 *                 contact_value: "+919201910701"
 *             phone_with_country_code_no_plus:
 *               summary: Phone with country code but no + prefix in contact_value
 *               description: Country code included but without + prefix
 *               value:
 *                 contact_value: "919201910701"
 *             phone_with_separate_country_code:
 *               summary: Phone number with separate country_code field (Recommended for flexibility)
 *               description: Phone number and country code sent separately - most flexible format
 *               value:
 *                 contact_value: "9201910701"
 *                 country_code: "91"
 *             phone_with_separate_country_code_plus:
 *               summary: Phone with separate country_code field using + prefix
 *               description: Country code with + prefix in separate field
 *               value:
 *                 contact_value: "9201910701"
 *                 country_code: "+91"
 *             phone_as_number_with_country_code:
 *               summary: Phone as number type with country code
 *               description: contact_value can be sent as number (not string)
 *               value:
 *                 contact_value: 9201910701
 *                 country_code: "91"
 *             phone_auto_detect_indian:
 *               summary: Phone number without country code - auto-detected as Indian
 *               description: 10-digit number starting with 6-9 will be auto-detected as Indian (+91)
 *               value:
 *                 contact_value: "9201910701"
 *             phone_auto_detect_us:
 *               summary: Phone number without country code - auto-detected as US/Canada
 *               description: 10-digit number starting with 2-5 will be auto-detected as US/Canada (+1)
 *               value:
 *                 contact_value: "2345678901"
 *             email_example:
 *               summary: Email address
 *               description: Standard email format - OTP will be logged to console
 *               value:
 *                 contact_value: "user@example.com"
 *     responses:
 *       200:
 *         description: OTP sent successfully via SMS (for phone) or logged (for email)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   description: Success message indicating where OTP was sent
 *                   example: OTP sent to +919201910701
 *                 data:
 *                   type: object
 *                   properties:
 *                     session_id:
 *                       type: string
 *                       description: Temporary session ID for OTP verification (valid for 10 minutes)
 *       400:
 *         description: Invalid contact value or phone number format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               invalidFormat:
 *                 summary: Invalid phone number format
 *                 value:
 *                   success: false
 *                   message: Invalid phone number format. Please use E.164 format (e.g., +1234567890)
 *       500:
 *         description: Twilio service error or SMS sending failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               twilioError:
 *                 summary: Twilio configuration error
 *                 value:
 *                   success: false
 *                   message: Twilio is not configured. Please set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env
 */
router.post(
  '/request-otp',
  validateRequest([
    body('contact_value')
      .notEmpty()
      .withMessage('Contact value (phone or email) is required')
      .custom((value) => {
        // Accept both string and number types
        if (typeof value !== 'string' && typeof value !== 'number') {
          throw new Error('Contact value must be a string or number');
        }
        return true;
      }),
    body('country_code')
      .optional()
      .isString()
      .withMessage('Country code must be a string (e.g., "91" or "+91")')
  ]),
  authController.requestOtp
);

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Verify OTP (Step 2)
 *     description: |
 *       Validates the 6-digit OTP code sent via SMS (for phone) or provided (for email).
 *       - Returns `is_new_user: true` if user doesn't exist (proceed to Step 3)
 *       - Returns `is_new_user: false` with `auth_token` if user exists (login complete)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *               - otp_code
 *             properties:
 *               session_id:
 *                 type: string
 *                 description: |
 *                   [REQUIRED] Session ID from request-otp response.
 *                   This is the session_id returned in Step 1 (request-otp).
 *                 example: "session_1234567890_abc123"
 *               otp_code:
 *                 type: string
 *                 description: |
 *                   [REQUIRED] 6-digit OTP code.
 *                   Must be exactly 6 digits (0-9 only).
 *                   This is the code sent via SMS or email in Step 1.
 *                 pattern: '^[0-9]{6}$'
 *                 example: "123456"
 *           example:
 *             session_id: session_1234567890_abc123
 *             otp_code: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OTP verified successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     is_new_user:
 *                       type: boolean
 *                       description: true if user doesn't exist, false if existing user
 *                     auth_token:
 *                       type: string
 *                       description: JWT token (only for existing users)
 *                     user_id:
 *                       type: string
 *                       description: User ID (only for existing users)
 *       400:
 *         description: Invalid OTP or expired session
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/verify-otp',
  validateRequest([
    body('session_id').notEmpty().withMessage('Session ID is required'),
    body('otp_code')
      .isLength({ min: 6, max: 6 })
      .withMessage('OTP code must be 6 digits')
      .matches(/^[0-9]{6}$/)
      .withMessage('OTP code must contain only digits')
  ]),
  authController.verifyOtp
);

/**
 * @swagger
 * /auth/complete-profile:
 *   post:
 *     summary: Complete Profile (Step 3)
 *     description: Final step for new users. Creates user account after OTP verification. Works for both Web and Mobile clients.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *               - name
 *               - username
 *             properties:
 *               session_id:
 *                 type: string
 *                 description: |
 *                   [REQUIRED] Session ID from verify-otp response.
 *                   This is the session_id from Step 2 (verify-otp).
 *                 example: "session_1234567890_abc123"
 *               name:
 *                 type: string
 *                 description: |
 *                   [REQUIRED] User's full name.
 *                   Must not be empty after trimming whitespace.
 *                 example: "John Doe"
 *               username:
 *                 type: string
 *                 description: |
 *                   [REQUIRED] Unique username.
 *                   - Must be between 3 and 20 characters
 *                   - Can only contain letters (a-z, A-Z), numbers (0-9), and underscores (_)
 *                   - Must be unique (not already taken by another user)
 *                 example: "johndoe"
 *               profile_image:
 *                 type: string
 *                 description: |
 *                   [OPTIONAL] Profile image.
 *                   - Can be Base64 encoded image (e.g., "data:image/jpeg;base64,...")
 *                   - Or a file upload reference/URL
 *                   - If not provided, user will have no profile image
 *                 example: "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
 *           example:
 *             session_id: session_1234567890_abc123
 *             name: John Doe
 *             username: johndoe
 *             profile_image: data:image/jpeg;base64,/9j/4AAQSkZJRg...
 *     responses:
 *       201:
 *         description: Profile created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     auth_token:
 *                       type: string
 *                       description: JWT authentication token
 *                     user_id:
 *                       type: string
 *                       description: Created user ID
 *                     profile_url:
 *                       type: string
 *                       description: URL of uploaded profile image (if provided)
 *       400:
 *         description: Validation error, username taken, or invalid session
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/complete-profile',
  validateRequest([
    body('session_id').notEmpty().withMessage('Session ID is required'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('username')
      .trim()
      .notEmpty()
      .withMessage('Username is required')
      .isLength({ min: 3, max: 20 })
      .withMessage('Username must be between 3 and 20 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username can only contain letters, numbers, and underscores')
  ]),
  authController.completeProfile
);

/**
 * @swagger
 * /auth/admin-login:
 *   post:
 *     summary: Admin/Staff Login
 *     description: Secure login for administrators and staff members using password.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: "admin"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "Admin@123"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         role:
 *                           type: string
 *                         token:
 *                           type: string
 *       401:
 *         description: Invalid credentials
 */
router.post(
  '/admin-login',
  validateRequest([
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
  ]),
  authController.adminLogin
);

export { router as authRoutes };
