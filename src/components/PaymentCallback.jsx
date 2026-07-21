import React, { useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import Spinner from "./Spinner";
import { useMyContext } from "../Context/MyContext";

const PaymentCallback = () => {
  const navigate = useNavigate();
  const { clearCart } = useMyContext();
  const hasHandledPayment = useRef(false); // ✅ flag to prevent multiple toasts

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("transaction_ref");

    // ✅ Only proceed if reference exists
    if (!reference) {
      // Optional: redirect silently without toast
      navigate("/");
      return;
    }

    const unsub = onSnapshot(
      doc(db, "transactions", reference),
      (snap) => {
        if (!snap.exists() || hasHandledPayment.current) return;

        const data = snap.data();

        if (data.status === "paid") {
          hasHandledPayment.current = true;
          toast.success("Payment successful 🎉");
          clearCart();
          unsub();
          navigate("/");
        } else if (data.status === "failed") {
          hasHandledPayment.current = true;
          toast.error("Payment failed ❌");
          unsub();
          navigate("/");
        }
      },
      (error) => {
        if (!hasHandledPayment.current) {
          hasHandledPayment.current = true;
          toast.error("Unable to confirm payment");
          navigate("/");
        }
      }
    );

    return () => unsub();
  }, [navigate, clearCart]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center gap-4">
      <Spinner />
      <p className="text-gray-700 font-medium text-sm mt-24">
        Please wait, confirming payment...
      </p>
    </div>
  );
};

export default PaymentCallback;
