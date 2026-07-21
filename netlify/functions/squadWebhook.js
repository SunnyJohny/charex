// import crypto from "crypto";
// import admin from "firebase-admin";

// /**
//  * ======================================================
//  * Firebase Admin Init
//  * ======================================================
//  */
// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert({
//       projectId: process.env.FIREBASE_PROJECT_ID,
//       clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
//       privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
//     }),
//   });
// }

// const db = admin.firestore();
// console.log("🔥 WEBHOOK FUNCTION HIT 🔥");


// /**
//  * ======================================================
//  * Verify Squad Webhook Signature
//  * ======================================================
//  */
// const verifySquadWebhook = (rawBody, signature) => {
//   const hash = crypto
//     .createHmac("sha512", process.env.SQUAD_WEBHOOK_SECRET)
//     .update(rawBody)
//     .digest("hex")
//     .toUpperCase();

//   return hash === signature.toUpperCase();
// };

// /**
//  * ======================================================
//  * Webhook Handler
//  * ======================================================
//  */
// export const handler = async (event) => {
//   try {
//     const rawBody = event.body;

//     const signature =
//       event.headers["x-squad-encrypted-body"] ||
//       event.headers["X-Squad-Encrypted-Body"];

//     const isDev = process.env.NODE_ENV !== "production";

//     if (!isDev) {
//       if (!signature) {
//         return { statusCode: 400, body: "Missing webhook signature" };
//       }

//       const isValid = verifySquadWebhook(rawBody, signature);
//       if (!isValid) {
//         console.log("❌ Invalid Squad webhook signature");
//         return { statusCode: 401, body: "Invalid signature" };
//       }
//     }

//     const payload = JSON.parse(rawBody);
//     const { Event, Body } = payload;

//     if (!Body || !Body.transaction_ref) {
//       return { statusCode: 400, body: "Invalid webhook payload" };
//     }

//     const {
//       transaction_ref,
//       amount,
//       email,
//       currency,
//       transaction_status,
//     } = Body;

//     /**
//      * ======================================================
//      * Idempotency check
//      * ======================================================
//      */
//     const txRef = db.collection("transactions").doc(transaction_ref);
//     const existingTx = await txRef.get();

//     if (existingTx.exists && existingTx.data().status === "paid") {
//       return { statusCode: 200, body: "Already processed" };
//     }

//     /**
//      * ======================================================
//      * Handle success
//      * ======================================================
//      */
//     if (Event === "charge_successful") {
//       await txRef.set(
//         {
//           transaction_ref,
//           email,
//           amount,
//           currency,
//           status: "paid",
//           paidAt: admin.firestore.FieldValue.serverTimestamp(),
//         },
//         { merge: true }
//       );

//       // 🔥 Update linked order
//       const orderSnap = await db
//         .collection("orders")
//         .where("payment.reference", "==", transaction_ref)
//         .limit(1)
//         .get();

//       if (!orderSnap.empty) {
//         await orderSnap.docs[0].ref.update({
//           "payment.status": "Paid",
//           orderStatus: "Processing",
//           updatedAt: admin.firestore.FieldValue.serverTimestamp(),
//         });
//       }
//     }

//     /**
//      * ======================================================
//      * Handle failure
//      * ======================================================
//      */
//     if (Event === "charge_failed") {
//       await txRef.set(
//         {
//           status: "failed",
//           updatedAt: admin.firestore.FieldValue.serverTimestamp(),
//         },
//         { merge: true }
//       );
//     }

//     return {
//       statusCode: 200,
//       body: "Webhook processed successfully",
//     };
//   } catch (error) {
//     console.error("Webhook error:", error);
//     return {
//       statusCode: 500,
//       body: "Webhook processing failed",
//     };
//   }
// };

import crypto from "crypto";
import admin from "firebase-admin";

/**
 * ======================================================
 * Firebase Admin Init (Netlify-safe)
 * ======================================================
 */
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

const db = admin.firestore();

/**
 * ======================================================
 * Verify Squad Webhook Signature
 * ======================================================
 */
const verifySquadWebhook = (rawBody, signature) => {
  const hash = crypto
    .createHmac("sha512", process.env.SQUAD_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex")
    .toUpperCase();

  return hash === signature.toUpperCase();
};

/**
 * ======================================================
 * Webhook Handler
 * ======================================================
 */
export const handler = async (event) => {
  console.log("🔥🔥 SQUAD WEBHOOK RECEIVED 🔥🔥");

  try {
    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: "Method Not Allowed" };
    }

    const rawBody = event.body;

    const signature =
      event.headers["x-squad-encrypted-body"] ||
      event.headers["X-Squad-Encrypted-Body"];

    const isDev = process.env.NODE_ENV !== "production";

    /**
     * ======================================================
     * Verify Signature (Production Only)
     * ======================================================
     */
    if (!isDev) {
      if (!signature) {
        console.log("❌ Missing webhook signature");
        return { statusCode: 400, body: "Missing signature" };
      }

      const isValid = verifySquadWebhook(rawBody, signature);
      if (!isValid) {
        console.log("❌ Invalid webhook signature");
        return { statusCode: 401, body: "Invalid signature" };
      }

      console.log("✅ Signature verified");
    } else {
      console.log("⚠️ DEV MODE — signature check skipped");
    }

    /**
     * ======================================================
     * Parse Payload
     * ======================================================
     */
    const payload = JSON.parse(rawBody);
    const { Event, Body } = payload;

    if (!Body || !Body.transaction_ref) {
      console.log("❌ Invalid payload");
      return { statusCode: 400, body: "Invalid payload" };
    }

    const {
      transaction_ref,
      amount,
      email,
      currency,
      transaction_status,
    } = Body;

    console.log("📦 Event:", Event);
    console.log("📦 Reference:", transaction_ref);

    /**
     * ======================================================
     * Fetch Transaction
     * ======================================================
     */
    const txRef = db.collection("transactions").doc(transaction_ref);
    const txSnap = await txRef.get();

    if (!txSnap.exists) {
      console.log("❌ Transaction not found");
      return { statusCode: 404, body: "Transaction not found" };
    }

    const txData = txSnap.data();

    /**
     * ======================================================
     * Idempotency Guard
     * ======================================================
     */
    if (txData.status === "paid") {
      console.log("🔁 Transaction already processed");
      return { statusCode: 200, body: "Already processed" };
    }

    const { userId, orderId } = txData;

    if (!userId || !orderId) {
      console.log("❌ Missing userId or orderId on transaction");
      return { statusCode: 400, body: "Invalid transaction linkage" };
    }

    const userOrderRef = db
      .collection("users")
      .doc(userId)
      .collection("orders")
      .doc(orderId);

    /**
     * ======================================================
     * SUCCESS EVENT
     * ======================================================
     */
    if (Event === "charge_successful") {
      console.log("✅ Payment successful");

      // Update transaction
      await txRef.update({
        status: "paid",
        verified: true,
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
        rawWebhook: payload,
      });

      console.log("💾 Transaction updated");

      // Update user order
      await userOrderRef.update({
        orderStatus: "Paid",
        "payment.status": "Paid",
        "payment.paidAt": admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log("📦 User order marked as PAID");
    }

    /**
     * ======================================================
     * FAILURE EVENT
     * ======================================================
     */
    if (Event === "charge_failed") {
      console.log("❌ Payment failed");

      await txRef.update({
        status: "failed",
        verified: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        rawWebhook: payload,
      });

      await userOrderRef.update({
        orderStatus: "Failed",
        "payment.status": "Failed",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log("📦 User order marked as FAILED");
    }

    console.log("✅ Webhook processed successfully");

    return {
      statusCode: 200,
      body: "Webhook handled",
    };
  } catch (error) {
    console.error("🔥 WEBHOOK ERROR:", error);

    return {
      statusCode: 500,
      body: "Webhook error",
    };
  }
};
