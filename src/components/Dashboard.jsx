import React, { useEffect, useState, useCallback } from "react";
import { useMyContext } from "../Context/MyContext";
import OrdersTable from "./OrdersTable";
import VisitorsTracker from "./visitorTracker";
import InventoryPage from "./InventoryPage";
import SalesPage from "./SalesPage";
import UsersPage from "./UsersPage";
import PaymentsPage from "./PaymentsPage";

import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useLocation } from "react-router-dom";

const Dashboard = () => {
  const { currentUser, orders } = useMyContext();
  const location = useLocation();

  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [showVisitorsModal, setShowVisitorsModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [showSalesModal, setShowSalesModal] = useState(false);
  const [showUsersModal, setShowUsersModal] = useState(false);
  const [showPaymentsModal, setShowPaymentsModal] = useState(false);

  const [totalVisitors, setTotalVisitors] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);

  const userName = currentUser?.name || "Guest User";
  const userRole = currentUser?.role || "Regular User";
  const userID = currentUser?.uid ? currentUser.uid.substring(0, 6) : "----";

  /* ---------------- FETCH NON-ORDER STATS ---------------- */
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const visitorsSnap = await getDocs(collection(db, "visitors"));
        setTotalVisitors(visitorsSnap.size);

        const productsSnap = await getDocs(collection(db, "dishes"));
        setTotalProducts(productsSnap.size);

        const usersSnap = await getDocs(collection(db, "users"));
        setTotalUsers(usersSnap.size);
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, []);

  /* ---------------- ORDER-BASED CALCULATIONS ---------------- */

  // 🔹 Total sales (ALL orders, paid + pending)
  const totalSales = (orders || []).reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );

  // ✅ Payments Received (ONLY PAID / SUCCESS)
  const totalPaymentsReceived = (orders || [])
    .filter((o) => o.payment?.status === "Paid" || o.payment?.status === "Success")
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  // 🔹 Customer personal transactions
  const myTransactions = (orders || [])
    .filter((o) => o.userId === currentUser?.uid)
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  /* ---------------- DASHBOARD CARDS ---------------- */

  const adminCards = [
    {
      title: "Total Products / Inventory",
      color: "bg-green-500",
      total: totalProducts,
      isInventory: true,
    },
    {
      title: "Orders / Sales",
      color: "bg-red-500",
      total: (orders || []).length,
      isOrders: true,
    },
    {
      title: "Visitors",
      color: "bg-purple-500",
      total: totalVisitors,
      isVisitors: true,
    },
    {
      title: "Payments Received (₦)",
      color: "bg-teal-500",
      total: totalPaymentsReceived,
      isPayments: true,
    },
    {
      title: "Users",
      color: "bg-indigo-500",
      total: totalUsers,
      isUsers: true,
    },
  ];

  const customerCards = [
    {
      title: "My Orders",
      color: "bg-red-500",
      total: (orders || []).filter((o) => o.userId === currentUser?.uid).length,
      isOrders: true,
    },
    {
      title: "My Transactions (₦)",
      color: "bg-indigo-500",
      total: (orders || []).filter((o) => o.userId === currentUser?.uid).length,
      isOrders: true,
    },
  ];

  // ✅ Close everything (memoized so effects can use it safely)
  const closeAllModals = useCallback(() => {
    setShowOrdersModal(false);
    setShowVisitorsModal(false);
    setShowInventoryModal(false);
    setShowSalesModal(false);
    setShowUsersModal(false);
    setShowPaymentsModal(false);

    try {
      document.body.style.overflow = "";
    } catch {}
  }, []);

  const isAnyModalOpen =
    showOrdersModal ||
    showVisitorsModal ||
    showInventoryModal ||
    showSalesModal ||
    showUsersModal ||
    showPaymentsModal;

  // ✅ LOCK BACKGROUND SCROLL WHEN ANY MODAL IS OPEN
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = prev || "";
    };
  }, [isAnyModalOpen]);

  // ✅ IMPORTANT: Listen for the global event dispatched from OrdersTable
  // This lets OrdersTable close the Dashboard modal shell reliably.
  useEffect(() => {
    const handler = () => closeAllModals();
    window.addEventListener("close-all-dashboard-modals", handler);
    return () => window.removeEventListener("close-all-dashboard-modals", handler);
  }, [closeAllModals]);

  // ✅ Close all modals when route changes
  useEffect(() => {
    closeAllModals();
  }, [location.pathname, location.search, closeAllModals]);

  const handleCardClick = (card) => {
    // ✅ ensure only ONE modal opens
    closeAllModals();

    // ✅ open the selected modal next tick (avoids overlap/race on some browsers)
    setTimeout(() => {
      if (card.isOrders) setShowOrdersModal(true);
      else if (card.isVisitors) setShowVisitorsModal(true);
      else if (card.isInventory) setShowInventoryModal(true);
      else if (card.isSales) setShowSalesModal(true);
      else if (card.isUsers) setShowUsersModal(true);
      else if (card.isPayments) setShowPaymentsModal(true);
    }, 0);
  };

  return (
    <div className="p-6 md:p-12 bg-gray-100 min-h-screen">
      {/* ✅ When a card is selected, hide dashboard content */}
      {!isAnyModalOpen && (
        <>
          {/* PROFILE */}
          <div className="flex flex-col items-center bg-white p-6 rounded-2xl shadow-md w-full max-w-sm mx-auto mb-8">
            <div className="w-16 h-16 bg-gray-300 rounded-full mb-3 flex items-center justify-center text-xl font-semibold text-white">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-gray-800 mb-1">{userName}</p>
              <p className="text-sm text-gray-500 mb-1">{userRole}</p>
              <p className="text-sm text-gray-400">User ID: {userID}...</p>
            </div>
          </div>

          {/* CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {(userRole === "admin" ? adminCards : customerCards).map((card) => (
              <div
                key={card.title}
                role="button"
                tabIndex={0}
                onClick={() => handleCardClick(card)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleCardClick(card);
                }}
                className={`${card.color} cursor-pointer rounded-2xl p-6 flex flex-col justify-center items-center text-white shadow-md hover:scale-105 transform transition`}
              >
                <p className="font-bold text-lg text-center">{card.title}</p>
                <p className="mt-2 text-2xl font-extrabold">{card.total}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* MODALS */}
      {showOrdersModal && (
        <Modal close={() => setShowOrdersModal(false)}>
          <OrdersTable onClose={() => setShowOrdersModal(false)} />
        </Modal>
      )}

      {showVisitorsModal && (
        <Modal close={() => setShowVisitorsModal(false)}>
          <VisitorsTracker />
        </Modal>
      )}

      {showInventoryModal && (
        <Modal close={() => setShowInventoryModal(false)}>
          <InventoryPage />
        </Modal>
      )}

      {showSalesModal && (
        <Modal close={() => setShowSalesModal(false)}>
          <SalesPage />
        </Modal>
      )}

      {showUsersModal && (
        <Modal close={() => setShowUsersModal(false)}>
          <UsersPage />
        </Modal>
      )}

      {showPaymentsModal && (
        <Modal close={() => setShowPaymentsModal(false)}>
          <PaymentsPage />
        </Modal>
      )}
    </div>
  );
};

/* ---------------- REUSABLE MODAL ---------------- */
const Modal = ({ close, children }) => (
  <div
    className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[1000]"
    onClick={close} // ✅ click outside closes
    role="presentation"
  >
    <div
      className="bg-white rounded-2xl shadow-2xl w-11/12 max-w-6xl h-[90vh] relative flex flex-col"
      onClick={(e) => e.stopPropagation()} // ✅ prevent inside clicks from closing
      role="presentation"
    >
      <button
        type="button"
        onClick={close}
        className="absolute top-3 right-4 text-gray-600 hover:text-red-600 text-xl font-bold"
      >
        ✕
      </button>
      <div className="mt-12 overflow-y-auto px-4 pb-6 flex-1">{children}</div>
    </div>
  </div>
);

export default Dashboard;