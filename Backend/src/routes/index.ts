import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { userRoutes } from './user.routes';
import { profileRoutes } from './profile.routes';
import { yantraRoutes } from './yantra.routes';
import { panchangamRoutes } from './panchangam.routes';
import { simulationRoutes } from './simulation.routes';
import { downloadsRoutes } from './downloads.routes';
import { communityRoutes } from './community.routes';
import { commentsRoutes } from './comments.routes';
import { attachmentsRoutes } from './attachments.routes';
import { kundaliRoutes } from './kundali.routes';
import { aiRoutes } from './ai.routes';
import { stellariumRoutes } from './stellarium.routes';
import { classroomRoutes } from './classroom.routes';
import glossaryRoutes from './glossary.routes';
import { notificationRoutes } from './notification.routes';
import { astronomyRoutes } from './astronomy.routes';
import { libraryRoutes } from './library.routes';

/**
 * Main Router
 * Aggregates all route modules
 * All routes are prefixed with /api/v1 (configured in app.ts)
 */

const router = Router();

/**
 * @swagger
 * /:
 *   get:
 *     summary: API root endpoint
 *     description: Returns API information and available endpoints
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API information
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
 *                   example: Anantara API v1
 *                 version:
 *                   type: string
 *                   example: v1
 *                 endpoints:
 *                   type: object
 *                   additionalProperties: true
 *                   properties:
 *                     health:
 *                       type: string
 *                       example: /api/v1/health
 *                     auth:
 *                       type: object
 *                       properties:
 *                         register:
 *                           type: string
 *                           example: POST /api/v1/auth/register
 *                         login:
 *                           type: string
 *                           example: POST /api/v1/auth/login
 *                         refresh:
 *                           type: string
 *                           example: POST /api/v1/auth/refresh
 *                         logout:
 *                           type: string
 *                           example: POST /api/v1/auth/logout
 *                     users:
 *                       type: object
 *                       properties:
 *                         getCurrentUser:
 *                           type: string
 *                           example: GET /api/v1/users/me
 *                         updateUser:
 *                           type: string
 *                           example: PATCH /api/v1/users/me
 *                         getUserById:
 *                           type: string
 *                           example: GET /api/v1/users/:id
 *                     delete:
 *                       type: object
 *                       properties:
 *                         deleteUser:
 *                           type: string
 *                           example: DELETE /api/v1/users/:id
 *                         deleteYantra:
 *                           type: string
 *                           example: DELETE /api/v1/yantras/:id
 *                         deletePost:
 *                           type: string
 *                           example: DELETE /api/v1/posts/:id
 *                         deletePostByAdmin:
 *                           type: string
 *                           example: DELETE /api/v1/posts/:id/admin
 *                         deleteComment:
 *                           type: string
 *                           example: DELETE /api/v1/comments/:id
 *                         deleteGlossaryTerm:
 *                           type: string
 *                           example: DELETE /api/v1/glossary/:id
 *                     newApis:
 *                       type: object
 *                       description: Recently added APIs (no authentication required)
 *                       properties:
 *                         deleteUser:
 *                           type: string
 *                           example: DELETE /api/v1/users/:id
 *                         deleteYantra:
 *                           type: string
 *                           example: DELETE /api/v1/yantras/:id
 *                         updateYantra:
 *                           type: string
 *                           example: PUT /api/v1/yantras/:id
 *                         deletePostByAdmin:
 *                           type: string
 *                           example: DELETE /api/v1/posts/:id/admin
 *                         createGlossaryTerm:
 *                           type: string
 *                           example: POST /api/v1/glossary
 *                         updateGlossaryTerm:
 *                           type: string
 *                           example: PUT /api/v1/glossary/:id
 *                         deleteGlossaryTerm:
 *                           type: string
 *                           example: DELETE /api/v1/glossary/:id
 *                 documentation:
 *                   type: string
 *                   example: /api-docs
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Anantara API v1',
    version: 'v1',
    endpoints: {
      health: '/api/v1/health',
      auth: {
        requestOtp: 'POST /api/v1/auth/request-otp',
        verifyOtp: 'POST /api/v1/auth/verify-otp',
        completeProfile: 'POST /api/v1/auth/complete-profile'
      },
      profile: {
        uploadPhoto: 'POST /api/v1/profile/upload-photo'
      },
      users: {
        getAllUsers: 'GET /api/v1/users',
        getCurrentUser: 'GET /api/v1/users/me',
        updateUser: 'PUT /api/v1/users/me',
        getUserById: 'GET /api/v1/users/:id'
      },
      yantras: {
        list: 'GET /api/v1/yantras',
        getById: 'GET /api/v1/yantras/:id',
        create: 'POST /api/v1/yantras',
        update: 'PUT /api/v1/yantras/:id'
      },
      delete: {
        deleteUser: 'DELETE /api/v1/users/:id',
        deleteYantra: 'DELETE /api/v1/yantras/:id',
        deletePost: 'DELETE /api/v1/posts/:id',
        deletePostByAdmin: 'DELETE /api/v1/posts/:id/admin',
        deleteComment: 'DELETE /api/v1/comments/:id',
        deleteGlossaryTerm: 'DELETE /api/v1/glossary/:id'
      },
      newApis: {
        deleteUser: 'DELETE /api/v1/users/:id',
        deleteYantra: 'DELETE /api/v1/yantras/:id',
        updateYantra: 'PUT /api/v1/yantras/:id',
        deletePostByAdmin: 'DELETE /api/v1/posts/:id/admin',
        createGlossaryTerm: 'POST /api/v1/glossary',
        updateGlossaryTerm: 'PUT /api/v1/glossary/:id',
        deleteGlossaryTerm: 'DELETE /api/v1/glossary/:id'
      },
      panchangam: {
        daily: 'GET /api/v1/panchangam/daily',
        monthly: 'GET /api/v1/panchangam/monthly',
        ekadashi: 'GET /api/v1/panchangam/ekadashi',
        insights: 'GET /api/v1/panchangam/insights'
      },
      simulation: {
        calculate: 'POST /api/v1/simulation/:yantra_id/calculate',
        compare: 'POST /api/v1/simulation/compare'
      },
      downloads: {
        yantra: 'GET /api/v1/downloads/yantra/:id'
      },
      community: {
        getPosts: 'GET /api/v1/posts',
        getPost: 'GET /api/v1/posts/:id',
        getPostsByUserId: 'GET /api/v1/posts/user/:user_id',
        createPost: 'POST /api/v1/posts',
        updatePost: 'PUT /api/v1/posts/:id',
        deletePost: 'DELETE /api/v1/posts/:id',
        likePost: 'POST /api/v1/posts/:id/like',
        resharePost: 'POST /api/v1/posts/:id/reshare',
        getComments: 'GET /api/v1/posts/:id/comments',
        addComment: 'POST /api/v1/posts/:id/comments',
        updateComment: 'PUT /api/v1/comments/:id',
        deleteComment: 'DELETE /api/v1/comments/:id',
        likeComment: 'POST /api/v1/comments/:id/like',
        getAttachment: 'GET /api/v1/attachments/:path'
      },
      kundali: {
        generate: 'POST /api/v1/kundali/generate'
      },
      ai: {
        chat: 'POST /api/v1/ai/chat'
      },
      stellarium: {
        skyData: 'GET /api/v1/stellarium/sky-data'
      },
      classroom: {
        lessons: 'GET /api/v1/classroom/lessons'
      },
      notifications: {
        registerToken: 'POST /api/v1/notifications/register-token',
        removeToken: 'POST /api/v1/notifications/remove-token',
        sendToUser: 'POST /api/v1/notifications/send-to-user',
        sendToDevice: 'POST /api/v1/notifications/send-to-device',
        sendToUsers: 'POST /api/v1/notifications/send-to-users',
        sendToTopic: 'POST /api/v1/notifications/send-to-topic',
        subscribeTopic: 'POST /api/v1/notifications/subscribe-topic',
        unsubscribeTopic: 'POST /api/v1/notifications/unsubscribe-topic'
      }
    },
    documentation: '/api-docs',
    timestamp: new Date().toISOString()
  });
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: API health check
 *     description: Returns API health status and version information
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is healthy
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
 *                   example: API is healthy
 *                 version:
 *                   type: string
 *                   example: v1
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
    version: 'v1',
    timestamp: new Date().toISOString()
  });
});

// Route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/profile', profileRoutes);
router.use('/yantras', yantraRoutes);
router.use('/panchangam', panchangamRoutes);
router.use('/simulation', simulationRoutes);
router.use('/downloads', downloadsRoutes);
router.use('/posts', communityRoutes);
router.use('/comments', commentsRoutes);
router.use('/attachments', attachmentsRoutes);
router.use('/kundali', kundaliRoutes);
router.use('/ai', aiRoutes);
router.use('/stellarium', stellariumRoutes);
router.use('/classroom', classroomRoutes);
router.use('/glossary', glossaryRoutes);
router.use('/notifications', notificationRoutes);
router.use('/astronomy', astronomyRoutes);
router.use('/library', libraryRoutes);

export { router as apiRoutes };

