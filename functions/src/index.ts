/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import * as logger from "firebase-functions/logger";
import {auth} from "firebase-functions/v1";
import {UserRecord} from "firebase-functions/v1/auth";
import * as admin from "firebase-admin";
// Initialize Firebase Admin
admin.initializeApp();

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({maxInstances: 10});

// Create user profile in Firestore and Stripe
// when user is created via Firebase Auth
export const createUserProfile = auth.user().onCreate(
  async (user: UserRecord) => {
    try {
      logger.info(`Creating user profile for ${user.uid}`, {
        email: user.email,
        name: user.displayName,
      });
      const userProfile = {
        email: user.email || "",
        name: user.displayName || user.email?.split("@")[0] || "",
        mobile: null,
        photo_url: user.photoURL || null,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      };

      // Create user document with UID as document ID
      await admin.firestore()
        .collection("users")
        .doc(user.uid)
        .set(userProfile);

      logger.info(`Successfully created user profile for ${user.uid}`);
    } catch (error) {
      const errorMessage = error instanceof Error ?
        error.message : String(error);
      logger.error(`Error creating user profile for ${user.uid}:`, {
        error: errorMessage,
        errorDetails: error,
      });
      // Don't throw error to avoid breaking user creation process
    }
  }
);

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });
