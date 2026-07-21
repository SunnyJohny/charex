import React, { useState, useEffect } from "react";
import {
  FaHeart,
  FaShoppingCart,
  FaCheckCircle,
  FaClipboardList,
  FaListUl,
} from "react-icons/fa";
import { useMyContext } from "../Context/MyContext";
import OrdersTable from "./OrdersTable";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { v4 as uuidv4 } from "uuid";

const BottomNav = () => {
  const {
    statusFilter,
    setStatusFilter,
    setFilterCategory,
    showOrdersModal,
    setShowOrdersModal,
  } = useMyContext();

  const [activeTab, setActiveTab] = useState("all");
  const [visitorId, setVisitorId] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => setUser(user));
    return unsubscribe;
  }, []);

  useEffect(() => {
    let vid = localStorage.getItem("visitorId");
    if (!vid) {
      vid = uuidv4();
      localStorage.setItem("visitorId", vid);
    }
    setVisitorId(vid);
  }, []);

  // Debug: log context statusFilter changes
  useEffect(() => {
    try {
      const normalize = (s) => (s || "").toString().toLowerCase().replace(/[^a-z0-9]+/g, "");
      // console.log("[BottomNav] context statusFilter changed -> raw:", statusFilter, "normalized:", normalize(statusFilter));
    } catch (err) {
      // console.error("[BottomNav] statusFilter log error", err);
    }
  }, [statusFilter]);

  const handleTabClick = (tab) => {
    // console.log("[BottomNav] handleTabClick:", tab);
    setShowOrdersModal(false);
    setActiveTab(tab);

    if (tab === "orders") {
      setShowOrdersModal(true);
      return;
    }

    const target = document.getElementById("cookingitems");
    if (target) {
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }

    const normalize = (s) => (s || "").toString().toLowerCase().replace(/[^a-z0-9]+/g, "");

    if (tab === "available") {
      setStatusFilter("Available");
      setFilterCategory(null);
      // console.log("[BottomNav] setStatusFilter -> raw: 'Available', normalized:", normalize("Available"));
    } else if (tab === "preorder") {
      setStatusFilter("Pre-order");
      setFilterCategory(null);
      // console.log("[BottomNav] setStatusFilter -> raw: 'Pre-order', normalized:", normalize("Pre-order"));
    } else if (tab === "wishlist") {
      setStatusFilter("Wishlist");
      setFilterCategory(null);
      // console.log("[BottomNav] setStatusFilter -> raw: 'Wishlist', normalized:", normalize("Wishlist"));
    } else if (tab === "all") {
      setStatusFilter(null);
      setFilterCategory(null);
      // console.log("[BottomNav] setStatusFilter -> raw: null");
    }
  };

  const tabsLeft = [
    {
      id: "orders",
      label: user?.isAdmin ? "Orders" : "My Orders",
      icon: <FaClipboardList />,
    },
    { id: "preorder", label: "Pre-Order", icon: <FaShoppingCart /> },
    { id: "available", label: "Available", icon: <FaCheckCircle /> },
    { id: "all", label: "All", icon: <FaListUl /> },
  ];

  const tabRight = {
    id: "wishlist",
    label: "Wishlist",
    icon: <FaHeart />,
  };

  return (
    <>
      {/* Fixed bottom navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 z-50">
        <div className="flex justify-between items-center">
          {/* Left side buttons */}
          <div className="flex flex-1">
            {tabsLeft.map(({ id, label, icon }) => (
              <button
                key={id}
                onClick={() => handleTabClick(id)}
                className={`relative flex flex-col justify-center items-center flex-1 py-2 ${
                  activeTab === id ? "text-red-600 bg-red-50" : "text-gray-500"
                } hover:text-red-500 transition duration-200`}
              >
                <div className="relative">
                  <span className="text-xl">{icon}</span>
                </div>
                <span className="text-xs mt-1 font-medium">{label}</span>
              </button>
            ))}
          </div>

          {/* Wishlist on the far right */}
          <button
            onClick={() => handleTabClick(tabRight.id)}
            className={`relative flex flex-col justify-center items-center w-20 py-2 ${
              activeTab === tabRight.id
                ? "text-red-600 bg-red-50"
                : "text-gray-500"
            } hover:text-red-500 transition duration-200 border-l border-gray-200`}
          >
            <span className="text-xl">{tabRight.icon}</span>
            <span className="text-xs mt-1 font-medium">{tabRight.label}</span>
          </button>
        </div>
      </div>

      {/* Orders Modal */}
      {showOrdersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1000]">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 max-w-5xl max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={() => setShowOrdersModal(false)}
              className="absolute top-3 right-4 text-gray-600 hover:text-red-600 text-xl font-bold"
            >
              ✕
            </button>
            <OrdersTable />
          </div>
        </div>
      )}
    </>
  );
};

export default BottomNav;