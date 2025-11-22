import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/auth.controller';
import { validateRequest } from '../middlewares/validation';

/**
 * Authentication Routes
 * OTP-based authentication flow (3 steps)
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
 *       Sends an OTP to the user's contact method. 
 *       - **Phone numbers**: OTP is sent via SMS using Twilio (must be in E.164 format, e.g., +1234567890)
 *       - **Email**: OTP is logged to console (email service can be integrated)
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
 *                 type: string
 *                 description: Phone number (E.164 format) or email address
 *                 example: +1234567890
 *           examples:
 *             phone:
 *               summary: Phone number example
 *               value:
 *                 contact_value: +1234567890
 *             email:
 *               summary: Email example
 *               value:
 *                 contact_value: user@example.com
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
 *                   example: OTP sent to +1234567890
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
 *                 description: Session ID from request-otp response
 *               otp_code:
 *                 type: string
 *                 description: 6-digit OTP code
 *                 pattern: '^[0-9]{6}$'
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
 *                 description: Session ID from verify-otp response
 *               name:
 *                 type: string
 *                 description: User's full name
 *                 example: John Doe
 *               username:
 *                 type: string
 *                 description: Unique username
 *                 example: johndoe
 *               profile_image:
 *                 type: string
 *                 description: Base64 encoded image or file upload reference (optional)
 *                 example: data:image/jpeg;base64,/9j/4AAQSkZJRg...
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

export { router as authRoutes };
