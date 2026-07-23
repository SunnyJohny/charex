import { useEffect, useState, useRef } from "react";
import { AiFillEyeInvisible, AiFillEye } from "react-icons/ai";
import { FaGoogle, FaFacebook } from "react-icons/fa";
import { FaBarsStaggered, FaXmark, FaEnvelope } from "react-icons/fa6";
import { FaUserCircle } from "react-icons/fa";
import cartIcon from "../assets/shopping-cart-svgrepo-com (1).svg";
import Dashboard from "./Dashboard"; // adjust path if needed

import {
  getAuth,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useMyContext } from "../Context/MyContext";
import Cart from "./Cart";
import SearchBar from "./SearchBar";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // ✅ Search dropdown -> detailed modal item
  const [selectedItem, setSelectedItem] = useState(null);
  const [loadingItemId, setLoadingItemId] = useState(null);

  // ✅ Detailed modal (variants/qty) state (like CookingItems)
  const [activeColor, setActiveColor] = useState(null);
  const [activeSize, setActiveSize] = useState(null);
  const [selectedQty, setSelectedQty] = useState(1);
  const [lastVariantSelection, setLastVariantSelection] = useState(null); // "color" | "size" | null
  const [savedScroll, setSavedScroll] = useState(0);

  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [showDashboard, setShowDashboard] = useState(false);

  // New: inbox modal state and selected note
  const [showInbox, setShowInbox] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);

  const {
    cart,
    toggleCart,
    isCartOpen,
    capitalizeWords,
    searchQuery,
    setSearchQuery,
    filteredCookingItems,
    addToCart,
    showSignInModal,
    setShowSignInModal,
    showSignUpModal,
    setShowSignUpModal,
    // pull notes and isAdmin from context if available
    notes,
    isAdmin,
  } = useMyContext();

  const auth = getAuth();

  // -----------------------------
  // Helpers (match CookingItems)
  // -----------------------------
  const normalize = (s) =>
    (s || "").toString().toLowerCase().replace(/[^a-z0-9]+/g, "");

  const getName = (maybeObjOrString) =>
    typeof maybeObjOrString === "string"
      ? maybeObjOrString
      : maybeObjOrString?.name ?? null;

  const hasVariants = (item) =>
    (Array.isArray(item?.colors) && item.colors.length > 0) ||
    (Array.isArray(item?.sizes) && item.sizes.length > 0);

  const toNum = (v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const getVariantPrice = (item, colorName, sizeName, lastSelection = null) => {
    if (!item) return 0;

    const basePrice =
      toNum(item.priceDiscounted) ?? toNum(item.priceOriginal) ?? 0;

    if (!hasVariants(item)) return basePrice;

    const sizeObj =
      sizeName && (item.sizes || []).find((s) => getName(s) === sizeName);

    const colorObj =
      colorName && (item.colors || []).find((c) => getName(c) === colorName);

    const sizePrice =
      sizeObj &&
      (toNum(sizeObj.priceDiscounted) ?? toNum(sizeObj.priceOriginal));

    const colorPrice =
      colorObj &&
      (toNum(colorObj.priceDiscounted) ?? toNum(colorObj.priceOriginal));

    if (lastSelection === "size") return sizePrice ?? colorPrice ?? basePrice;
    if (lastSelection === "color") return colorPrice ?? sizePrice ?? basePrice;

    return sizePrice ?? colorPrice ?? basePrice;
  };

  const getImageForVariant = (
    item,
    colorName,
    sizeName,
    lastSelection = null
  ) => {
    if (!item) return "/placeholder.jpg";

    const c = colorName ? String(colorName).trim() : null;
    const s = sizeName ? String(sizeName).trim() : null;

    const sizeUrl = s ? item?.sizeImages?.[s] : null;
    const colorUrl = c ? item?.colorImages?.[c] : null;

    if (lastSelection === "size")
      return sizeUrl || colorUrl || item.image || "/placeholder.jpg";
    if (lastSelection === "color")
      return colorUrl || sizeUrl || item.image || "/placeholder.jpg";

    return sizeUrl || colorUrl || item.image || "/placeholder.jpg";
  };

  const clampQtyToStock = (qty, stock) => {
    const q = Number(qty || 1);
    const s = Number(stock || 0);
    if (!Number.isFinite(q) || q <= 0) return 1;
    if (!Number.isFinite(s) || s <= 0) return 1;
    return Math.min(q, s);
  };

  // We don’t have full stock logic inside Navbar; use item.quantity if present.
  // (If your items use history-first stock, keep stock logic in CookingItems/Context.)
  const getApproxStock = (item) => {
    if (!item) return 0;
    // if variants exist and variant objects contain quantity, try those
    const cObj =
      activeColor && (item.colors || []).find((c) => getName(c) === activeColor);
    const sObj =
      activeSize && (item.sizes || []).find((s) => getName(s) === activeSize);

    const qFromVariant =
      Number(cObj?.quantity || 0) || Number(sObj?.quantity || 0) || null;

    if (qFromVariant !== null && qFromVariant !== 0) return qFromVariant;

    return Number(item.quantity || 0);
  };

  // ---------------------------------
  // Auth
  // ---------------------------------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleToggleCart = () => {
    toggleCart();
    if (isMenuOpen) setIsMenuOpen(false);
  };

  // Separate component for note with expansion
  const NoteItem = ({ note, formatTimestamp }) => {
    const [expanded, setExpanded] = useState(false);
    const { isAdmin, notes, setNotes } = useMyContext();

    const handleDeleteNote = async (e) => {
      e.stopPropagation(); // prevent collapsing
      if (!window.confirm("Are you sure you want to delete this note?")) return;

      try {
        await deleteDoc(doc(db, "Notes", note.id));

        if (setNotes) {
          setNotes(notes.filter((n) => n.id !== note.id));
        }

        toast.success("Note deleted successfully!");
      } catch (error) {
        console.error("Error deleting note:", error);
        toast.error("Failed to delete note");
      }
    };

    return (
      <div
        className="border rounded-md cursor-pointer hover:bg-gray-50 transition-all duration-300 overflow-hidden"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Header */}
        <div className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div className="flex flex-col">
            <p className="font-semibold">{note.userName || "Unknown Name"}</p>
            <p className="text-sm text-gray-600">
              {note.userEmail || "No Email"}
            </p>
            <p className="text-sm text-gray-600">
              {note.customerPhone || "No Phone"}
            </p>
            <p className="text-sm text-gray-600">
              {formatTimestamp(note.timestamp)}
            </p>
          </div>
        </div>

        {/* Note Body */}
        <div
          className={`px-4 text-gray-700 text-sm transition-all duration-300 ${
            expanded ? "max-h-96 opacity-100 pb-4" : "max-h-0 opacity-0"
          } overflow-hidden`}
        >
          {note.note}

          {/* Slide-in Delete Button */}
          {isAdmin && (
            <div
              className={`mt-4 flex justify-end transition-all duration-300 transform ${
                expanded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              <button
                onClick={handleDeleteNote}
                className="text-red-500 text-sm px-4 py-1.5 border border-red-500 rounded hover:bg-red-500 hover:text-white transition"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleScrollAdjust = (e, path) => {
    e.preventDefault();
    if (path === "profile") {
      setShowSignInModal(true);
      return;
    }
    const target = document.getElementById(path);
    if (target) {
      const offset = 100;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
      if (isMenuOpen) setIsMenuOpen(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      const { createUserWithEmailAndPassword, updateProfile } = await import(
        "firebase/auth"
      );
      const { doc, setDoc } = await import("firebase/firestore");
      const { db } = await import("../firebase");

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        signUpEmail,
        signUpPassword
      );
      const user = userCredential.user;

      await updateProfile(user, { displayName: signUpName });
      await setDoc(doc(db, "charex", "main", "users", user.uid), {
        uid: user.uid,
        name: signUpName,
        email: signUpEmail,
        role: "customer",
        createdAt: new Date(),
      });

      toast.success("Account created successfully!");
      setShowSignUpModal(false);
    } catch (error) {
      console.error("Sign-up error:", error);
      toast.error(error.message);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      if (userCredential.user) {
        toast.success("Signed in successfully!");
        setShowSignInModal(false);
      }
    } catch {
      toast.error("Bad user credentials");
    }
  };

  const handleForgotPassword = async (e) => {
    if (e?.preventDefault) e.preventDefault();

    const resetEmail = email.trim();

    if (!resetEmail) {
      toast.warn("Please enter your email address first.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(resetEmail)) {
      toast.warn("Please enter a valid email address.");
      return;
    }

    try {
      setResetPasswordLoading(true);

      const actionCodeSettings = {
        url: window.location.origin,
        handleCodeInApp: false,
      };

      await sendPasswordResetEmail(auth, resetEmail, actionCodeSettings);

      toast.success(
        `Password reset link sent to ${resetEmail}. Please check your inbox or spam folder.`
      );
    } catch (error) {
      console.error("Password reset error:", error);

      const errorCode = error?.code;

      if (errorCode === "auth/user-not-found") {
        toast.error("No account was found with this email address.");
      } else if (errorCode === "auth/invalid-email") {
        toast.error("Please enter a valid email address.");
      } else if (errorCode === "auth/too-many-requests") {
        toast.error("Too many attempts. Please wait and try again later.");
      } else if (errorCode === "auth/network-request-failed") {
        toast.error("Network error. Please check your internet connection.");
      } else {
        toast.error("Failed to send password reset link. Please try again.");
      }
    } finally {
      setResetPasswordLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    toast.info("Google sign-in is not available now. Please try again later.");
  };

  const handleFacebookSignIn = async () => {
    try {
      const { FacebookAuthProvider, signInWithPopup } = await import(
        "firebase/auth"
      );
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      toast.success(`Welcome, ${result.user.displayName || "Guest"}!`);
      setShowSignInModal(false);
    } catch (error) {
      console.error("Facebook Sign-in error:", error);
      toast.error("Facebook sign-in failed");
    }
  };

  const handleLogout = () => {
    signOut(auth)
      .then(() => toast.info("Logged out"))
      .catch(() => toast.error("Logout failed"));
  };

  // ✅ Detailed "Add to cart" from modal, variant-aware
  const handleAddToCartDetailed = async (item) => {
    if (!item) return;

    setLoadingItemId(item.id);

    try {
      await new Promise((res) => setTimeout(res, 200));

      const itemHasVariants = hasVariants(item);

      // Ensure defaults if variants exist
      const chosenColor =
        itemHasVariants && (Array.isArray(item.colors) && item.colors.length > 0)
          ? activeColor || getName(item.colors[0])
          : null;

      const chosenSize =
        itemHasVariants && (Array.isArray(item.sizes) && item.sizes.length > 0)
          ? activeSize || getName(item.sizes[0])
          : null;

      // stock best-effort (Navbar doesn’t own the real stock logic)
      const approxStock = getApproxStock(item);
      if (approxStock > 0) {
        const clamped = clampQtyToStock(selectedQty, approxStock);
        if (clamped !== selectedQty) {
          setSelectedQty(clamped);
          toast.info(`Only ${approxStock} left for this selection.`);
          return;
        }
      }

      const resolvedPrice = itemHasVariants
        ? getVariantPrice(item, chosenColor, chosenSize, lastVariantSelection)
        : Number(item.priceDiscounted) ?? Number(item.priceOriginal) ?? null;

      if (resolvedPrice === null) {
        toast.error("Price could not be resolved for this item.");
        return;
      }

      const variantImage = itemHasVariants
        ? getImageForVariant(item, chosenColor, chosenSize, lastVariantSelection)
        : item.image;

      // Clean variant id (no "noColor/noSize")
      const variantId = itemHasVariants
        ? [item.id, chosenColor, chosenSize].filter(Boolean).join("-")
        : item.id;

      const variants =
        itemHasVariants && (chosenColor || chosenSize)
          ? {
              ...(chosenColor ? { color: chosenColor } : {}),
              ...(chosenSize ? { size: chosenSize } : {}),
            }
          : null;

      const variantText =
        variants && Object.keys(variants).length
          ? Object.entries(variants)
              .map(([k, v]) => `${k}: ${v}`)
              .join(", ")
          : "";

      const itemWithVariant = {
        ...item,
        id: variantId,
        parentId: item.id,

        ...(chosenColor ? { selectedColor: chosenColor } : {}),
        ...(chosenSize ? { selectedSize: chosenSize } : {}),

        ...(variants ? { variants } : {}),
        variantText,

        variantImage,
        image: variantImage,
        quantity: Number(selectedQty) || 1,
        addedAt: Date.now(),
        status: item.status || "Available",
        variantPrice: resolvedPrice,
        price: resolvedPrice,
      };

      addToCart(itemWithVariant, resolvedPrice);
      toast.success(
        `✅ ${item.name} added to cart (${
          Number(selectedQty) || 1
        }${itemHasVariants ? ` • ${variantText || "variant"}` : ""})`
      );

      // Close modal after adding (optional behavior)
      setSelectedItem(null);
      setLastVariantSelection(null);
      setActiveColor(null);
      setActiveSize(null);
      setSelectedQty(1);
      setTimeout(() => {
        try {
          window.scrollTo({ top: savedScroll, behavior: "smooth" });
        } catch {}
      }, 250);
    } catch (e) {
      toast.error("Something went wrong while adding to cart");
    } finally {
      setLoadingItemId(null);
    }
  };

  const toggleVisibility = async (item) => {
    try {
      await updateDoc(doc(db, "charex", item.id), {
        available: !item.available,
      });
      toast.info(
        `Product is now ${!item.available ? "visible" : "hidden"} to visitors`
      );
    } catch {
      toast.error("Failed to toggle visibility");
    }
  };

  const confirmDeleteToast = async (item) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      await deleteDoc(doc(db, "charex", item.id));
      toast.success("Item deleted");
      setSelectedItem(null);
    }
  };

  // ✅ Updated nav items
  const navItems = [
    { link: "Home", path: "home" },
    { link: "About", path: "about" },
    { link: "FAQ", path: "faq" }, // ✅ added FAQ
    { link: "Profile", path: "profile" },
    { link: "Contact", path: "contact" },
  ];

  const username = currentUser?.email?.split("@")[0];

  const modalRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setSelectedItem(null);
        setLastVariantSelection(null);
        setActiveColor(null);
        setActiveSize(null);
        setSelectedQty(1);
      }
    };
    if (selectedItem) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedItem]);

  // Helper to format Firebase Timestamp or plain date
  const formatTimestamp = (ts) => {
    if (!ts) return "";
    try {
      if (typeof ts.toDate === "function") {
        return ts.toDate().toLocaleString();
      } else if (ts.seconds) {
        return new Date(ts.seconds * 1000).toLocaleString();
      } else {
        return new Date(ts).toLocaleString();
      }
    } catch {
      return "";
    }
  };

  // Determine admin: prefer context isAdmin, fallback to checking user custom claim in uid? For now use isAdmin OR check a heuristic (email contains 'admin')
  const userIsAdmin =
    Boolean(isAdmin) ||
    (currentUser?.email && currentUser.email.toLowerCase().includes("admin"));

  // ✅ When selecting from search dropdown: open detailed modal (scrollable), like CookingItems
  const openFromSearch = (item) => {
    if (!item) return;

    // optional: if item was hidden (available === false), block for visitors
    if (!userIsAdmin && item?.available === false) {
      toast.info("This product is currently hidden.");
      return;
    }

    setSavedScroll(window.scrollY);
    setSelectedItem(item);

    // default variant selection
    if (Array.isArray(item?.colors) && item.colors.length > 0) {
      setActiveColor(getName(item.colors?.[0]) || null);
    } else {
      setActiveColor(null);
    }
    setActiveSize(null);
    setSelectedQty(1);
    setLastVariantSelection(null);

    // hide dropdown results once user clicks an item
    setSearchQuery("");
  };

  return (
    <>
      <ToastContainer />
      <header className="fixed w-full z-50 transition-all duration-300 bg-white">
        <nav className="py-6 lg:px-24 px-4 bg-white shadow-lg relative overflow-visible">
          <div className="flex justify-between items-center text-base relative">
            {/* LEFT: MENU BUTTON (mobile only) */}
            <button
              onClick={toggleMenu}
              className="flex items-center gap-2 text-gray-600 p-2 border border-gray-500 rounded-full md:hidden"
            >
              {isMenuOpen ? (
                <FaXmark className="h-6 w-6" />
              ) : (
                <FaBarsStaggered className="h-6 w-6" />
              )}
              <span className="uppercase text-sm font-semibold">Menu</span>
            </button>

            {/* CENTER: LOGO */}
            <a
              href="/"
              className="absolute left-1/2 transform -translate-x-1/2 flex flex-col items-center"
            >
              <img
                src="/images/charexLogo.png"
                alt="Logo"
                className="h-20 md:h-24 lg:h-28 object-contain"
              />
            </a>

            {/* RIGHT: PROFILE + CART */}
            <div className="flex items-center gap-3 relative">
              <div
                className="flex flex-col items-center cursor-pointer"
                onClick={() => {
                  if (currentUser) {
                    setShowDashboard(true);
                  } else {
                    setShowSignInModal(true);
                  }
                }}
              >
                <FaUserCircle className="w-7 h-7 text-gray-600 hover:text-purple-600 transition" />
                <span className="text-xs text-gray-700 mt-1">Account</span>
              </div>

              <div
                onClick={handleToggleCart}
                className="relative cursor-pointer text-gray-600"
              >
                <img src={cartIcon} alt="Cart" className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-purple-600 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs">
                  {cart.length > 0 ? cart.length : 0}
                </span>
              </div>
            </div>

            {/* DESKTOP MENU */}
            <div className="hidden md:flex flex-1 items-center justify-end px-8 flex-wrap gap-6">
              <ul className="flex flex-wrap gap-6 items-center">
                {navItems.map(({ link, path }) => {
                  if (path === "profile" && currentUser) {
                    return (
                      <div
                        key="user-info"
                        className="ml-4 flex flex-col items-start"
                      >
                        <span className="text-sm text-gray-700 flex items-center gap-1">
                          👤 {username}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          {/* Inbox button shown for admins, placed before Logout */}
                          {userIsAdmin && (
                            <button
                              onClick={() => setShowInbox(true)}
                              className="text-xs text-purple-600 hover:underline mr-2 flex items-center gap-2"
                              title="Open Inbox (admin)"
                            >
                              Inbox
                              <span className="bg-purple-600 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs">
                                {Array.isArray(notes) ? notes.length : 0}
                              </span>
                            </button>
                          )}
                          <button
                            onClick={handleLogout}
                            className="text-xs text-red-500 hover:text-red-700"
                          >
                            Logout
                          </button>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <a
                      key={link}
                      href={`#${path}`}
                      onClick={(e) => handleScrollAdjust(e, path)}
                      className="text-base uppercase text-[#181818] hover:text-orange cursor-pointer"
                    >
                      {link}
                    </a>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="w-full border-t mt-2 mb-2 border-gray-200" />

          {/* SEARCH BAR */}
          <SearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          {searchQuery && filteredCookingItems.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white shadow-lg border rounded-lg z-40 max-h-80 overflow-y-auto">
              {filteredCookingItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openFromSearch(item)}
                  className="flex items-center gap-3 p-3 hover:bg-gray-100 cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {capitalizeWords(item.name)}
                    </h3>
                    <p className="text-sm text-gray-500">{item.category}</p>
                    <p className="text-sm text-purple-600 font-semibold">
                      ₦
                      {Number(
                        item.priceDiscounted ?? item.priceOriginal ?? 0
                      ).toLocaleString()}
                    </p>
                    {item?.status && (
                      <p className="text-xs text-gray-500">
                        Status: {item.status}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {searchQuery && filteredCookingItems.length === 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white border rounded-lg p-3 text-gray-500 text-center">
              No items match your search.
            </div>
          )}

          <div className="w-full border-b mt-2 border-gray-200" />

          {/* ✅ MOBILE MENU PANEL (white slide-in) */}
          <div
            className={`fixed top-0 left-0 w-3/4 sm:w-1/2 h-screen bg-white text-gray-800 z-50 transform transition-transform duration-300 ${
              isMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex justify-between items-center p-4 border-b border-gray-300">
              <a href="/" className="flex items-center">
                <img src="/images/charexLogo.png" alt="Logo" className="h-12" />
              </a>
              <button
                onClick={toggleMenu}
                className="text-gray-800 p-2 border border-gray-500 rounded-full"
              >
                <FaXmark className="h-6 w-6" />
              </button>
            </div>

            <ul className="flex flex-col items-start mt-6 space-y-6 px-6">
              {navItems.map(({ link, path }) => {
                if (path === "profile" && currentUser) {
                  return (
                    <span
                      key="user"
                      className="text-base uppercase font-semibold flex items-center gap-1"
                    >
                      👤 {username}
                    </span>
                  );
                }
                return (
                  <a
                    key={link}
                    href={`#${path}`}
                    onClick={(e) => handleScrollAdjust(e, path)}
                    className="text-base uppercase hover:text-orange cursor-pointer"
                  >
                    {link}
                  </a>
                );
              })}
              {/* 📩 Mobile: show inbox for admins with badge */}
              {currentUser && userIsAdmin && (
                <button
                  onClick={() => {
                    setShowInbox(true);
                    setIsMenuOpen(false);
                  }}
                  className="relative flex items-center gap-2 text-base uppercase font-medium text-gray-800 hover:text-purple-600 cursor-pointer"
                >
                  <FaEnvelope size={18} className="text-gray-700" />
                  <span>Inbox</span>

                  {/* 🔴 Red badge for message count with left margin */}
                  {Array.isArray(notes) && notes.length > 0 && (
                    <span className="ml-2 bg-purple-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                      {notes.length}
                    </span>
                  )}
                </button>
              )}

              {currentUser && (
                <button
                  onClick={handleLogout}
                  className="text-red-500 hover:underline mt-2"
                >
                  Logout
                </button>
              )}
            </ul>
          </div>
        </nav>
      </header>

      {/* CART PANEL */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white shadow-lg z-50 transform transition-transform duration-300 ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <Cart />
      </div>

      {/* ✅ DETAILED ITEM MODAL (from search dropdown) - scrollable like CookingItems */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div
            ref={modalRef}
            className="bg-white p-6 rounded-lg max-w-lg w-full relative shadow-xl overflow-y-auto max-h-[90vh] pb-[80px]"
            role="dialog"
            aria-modal="true"
          >
            <button
              onClick={() => {
                setSelectedItem(null);
                setLastVariantSelection(null);
                setActiveColor(null);
                setActiveSize(null);
                setSelectedQty(1);
                setTimeout(() => {
                  try {
                    window.scrollTo({ top: savedScroll, behavior: "smooth" });
                  } catch {}
                }, 250);
              }}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold mb-2 text-center">
              {capitalizeWords(selectedItem.name)}
            </h2>

            <img
              src={getImageForVariant(
                selectedItem,
                activeColor || getName(selectedItem.colors?.[0]) || null,
                activeSize || null,
                lastVariantSelection
              )}
              alt={selectedItem.name}
              className="w-full h-64 object-cover rounded mb-4"
            />

            {/* Status */}
            <p className="mb-2 text-sm font-semibold">
              Status:{" "}
              <span
                className={`px-2 py-1 text-xs rounded text-white ${
                  normalize(selectedItem.status) === "available"
                    ? "bg-green-600"
                    : "bg-yellow-600"
                }`}
              >
                {selectedItem.status || "Available"}
              </span>
            </p>

            {/* Category */}
            <p className="mb-2 text-sm italic text-gray-600">
              Category: {selectedItem.category || "Uncategorized"}
            </p>

            {/* Tracking stage (if exists) */}
            {selectedItem.trackingStage && (
              <p className="mb-2 text-sm font-semibold">
                Tracking Stage:{" "}
                <span className="px-2 py-1 text-xs rounded bg-gray-500 text-white">
                  {selectedItem.trackingStage}
                </span>
              </p>
            )}

            {/* Description */}
            <p className="mb-4 text-gray-700 leading-relaxed">
              {selectedItem.description || "No description available."}
            </p>

            {/* Color picker (if exists) */}
            {Array.isArray(selectedItem.colors) && selectedItem.colors.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-semibold mb-2">Colors:</p>
                <select
                  value={activeColor || ""}
                  onChange={(e) => {
                    const nextColor = e.target.value || null;
                    setActiveColor(nextColor);
                    setLastVariantSelection("color");
                  }}
                  className="w-full border px-3 py-2 rounded"
                >
                  <option value="">Select color</option>
                  {selectedItem.colors.map((c, idx) => {
                    const name = getName(c) || `color-${idx}`;
                    const price =
                      c?.priceDiscounted ??
                      c?.priceOriginal ??
                      selectedItem.priceDiscounted ??
                      selectedItem.priceOriginal ??
                      null;
                    const labelPrice = price
                      ? ` - ₦${Number(price).toLocaleString()}`
                      : "";
                    return (
                      <option key={name} value={name}>
                        {name}
                        {labelPrice}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* Size picker (if exists) */}
            {Array.isArray(selectedItem.sizes) && selectedItem.sizes.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-semibold mb-2">Sizes:</p>
                <select
                  value={activeSize || ""}
                  onChange={(e) => {
                    const nextSize = e.target.value || null;
                    setActiveSize(nextSize);
                    setLastVariantSelection("size");
                  }}
                  className="w-full border px-3 py-2 rounded"
                >
                  <option value="">Select size</option>
                  {selectedItem.sizes.map((s, idx) => {
                    const name = getName(s) || `size-${idx}`;
                    const price =
                      s?.priceDiscounted ??
                      s?.priceOriginal ??
                      selectedItem.priceDiscounted ??
                      selectedItem.priceOriginal ??
                      null;
                    const labelPrice = price
                      ? ` - ₦${Number(price).toLocaleString()}`
                      : "";
                    return (
                      <option key={name} value={name}>
                        {name}
                        {labelPrice}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* Price display */}
            <p className="mb-2 text-gray-400 line-through">
              Original: ₦
              {Number(selectedItem.priceOriginal ?? 0).toLocaleString()}
            </p>
            <p className="font-semibold text-purple-600 text-lg mb-2">
              Discount: ₦
              {Number(
                hasVariants(selectedItem)
                  ? getVariantPrice(
                      selectedItem,
                      activeColor,
                      activeSize,
                      lastVariantSelection
                    )
                  : selectedItem.priceDiscounted ?? selectedItem.priceOriginal ?? 0
              ).toLocaleString()}
            </p>

            {/* Shipment fee */}
            {selectedItem.shipmentFee && (
              <p className="text-sm text-gray-700 mb-4">
                🚚 Shipment Fee: ₦{Number(selectedItem.shipmentFee).toLocaleString()}{" "}
                <span className="italic text-gray-500">(paid separately)</span>
              </p>
            )}

            {/* Stock (best-effort) */}
            <p className="mb-3 text-sm font-semibold">
              Stock:{" "}
              <span className="px-2 py-1 text-xs rounded bg-gray-800 text-white">
                {getApproxStock(selectedItem)}
              </span>
            </p>

            {/* Qty picker */}
            <div className="mt-2 flex items-center gap-3">
              <p className="text-sm font-semibold">Quantity:</p>

              <button
                type="button"
                className="px-3 py-1 border rounded"
                onClick={() =>
                  setSelectedQty((q) => Math.max(1, Number(q || 1) - 1))
                }
              >
                -
              </button>

              <input
                type="number"
                min="1"
                value={selectedQty}
                onChange={(e) => {
                  const stock = getApproxStock(selectedItem);
                  if (stock > 0) {
                    const next = clampQtyToStock(e.target.value, stock);
                    setSelectedQty(next);
                    if (Number(e.target.value) > stock) {
                      toast.info(`Only ${stock} left for this selection.`);
                    }
                  } else {
                    setSelectedQty(Math.max(1, Number(e.target.value || 1)));
                  }
                }}
                className="w-20 border px-2 py-1 rounded text-center"
              />

              <button
                type="button"
                className="px-3 py-1 border rounded"
                onClick={() => {
                  const stock = getApproxStock(selectedItem);
                  setSelectedQty((q) => {
                    const next = Number(q || 1) + 1;
                    if (stock > 0 && next > stock) {
                      toast.info(`Only ${stock} left for this selection.`);
                      return stock;
                    }
                    return next;
                  });
                }}
              >
                +
              </button>

              <span className="text-xs text-gray-500 ml-auto">
                Max: {getApproxStock(selectedItem) || "—"}
              </span>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 mt-6">
              <button
                onClick={() => handleAddToCartDetailed(selectedItem)}
                disabled={loadingItemId === selectedItem.id}
                className={`px-4 py-2 rounded text-white ${
                  loadingItemId === selectedItem.id
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {loadingItemId === selectedItem.id
                  ? "Adding..."
                  : `Add ${selectedQty} to Cart`}
              </button>

              {/* Admin controls */}
              {currentUser && userIsAdmin && (
                <div className="flex justify-end gap-3 flex-wrap">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVisibility(selectedItem);
                    }}
                    className="text-gray-600 hover:text-gray-800 flex items-center gap-2 border px-3 py-2 rounded"
                    title="Toggle visibility"
                  >
                    {selectedItem.available ? (
                      <>
                        <AiFillEye /> Visible
                      </>
                    ) : (
                      <>
                        <AiFillEyeInvisible /> Hidden
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => toast.info("Edit modal logic goes here")}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => confirmDeleteToast(selectedItem)}
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INBOX MODAL (for admins) */}
      {showInbox && userIsAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
          <div className="bg-white p-4 md:p-6 rounded-md w-full max-w-[700px] relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowInbox(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold mb-4 text-center">
              Inbox - Notes
            </h2>

            {Array.isArray(notes) && notes.length > 0 ? (
              <div className="flex flex-col gap-4">
                {notes
                  .slice()
                  .sort((a, b) => {
                    const ta = a.timestamp?.seconds
                      ? a.timestamp.seconds
                      : a.timestamp
                      ? new Date(a.timestamp).getTime() / 1000
                      : 0;
                    const tb = b.timestamp?.seconds
                      ? b.timestamp.seconds
                      : b.timestamp
                      ? new Date(b.timestamp).getTime() / 1000
                      : 0;
                    return tb - ta;
                  })
                  .map((note) => (
                    <NoteItem
                      key={note.id}
                      note={note}
                      formatTimestamp={formatTimestamp}
                    />
                  ))}
              </div>
            ) : (
              <p className="text-center text-gray-500">No notes available.</p>
            )}
          </div>
        </div>
      )}

      {/* SIGN-IN MODAL */}
      {showSignInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white p-6 rounded-md w-[90%] md:w-[400px] relative">
            <h2 className="text-2xl font-bold mb-4 text-center">Sign In</h2>
            <form onSubmit={handleSignIn}>
              <input
                type="email"
                placeholder="Email"
                className="w-full mb-4 p-2 border border-gray-300 rounded"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div className="relative mb-4">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="w-full p-2 border border-gray-300 rounded"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {showPassword ? (
                  <AiFillEyeInvisible
                    className="absolute right-3 top-3 text-xl cursor-pointer"
                    onClick={() => setShowPassword((prev) => !prev)}
                  />
                ) : (
                  <AiFillEye
                    className="absolute right-3 top-3 text-xl cursor-pointer"
                    onClick={() => setShowPassword((prev) => !prev)}
                  />
                )}
              </div>

              <div className="flex items-center justify-between mb-4">
                <label className="flex items-center text-sm text-gray-600">
                  <input type="checkbox" className="mr-2 accent-purple-600" />{" "}
                  Remember me
                </label>
                <button
                  type="button"
                  className={`text-sm text-purple-600 hover:underline ${
                    resetPasswordLoading
                      ? "opacity-60 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                  onClick={handleForgotPassword}
                  disabled={resetPasswordLoading}
                >
                  {resetPasswordLoading ? "Sending link..." : "Forgot password?"}
                </button>
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition duration-200"
              >
                Sign In
              </button>

              <p className="text-sm text-center mt-2">
                Don't have an account?{" "}
                <span
                  onClick={() => {
                    setShowSignInModal(false);
                    setShowSignUpModal(true);
                  }}
                  className="text-purple-600 hover:underline cursor-pointer"
                >
                  Create one
                </span>
              </p>
            </form>

            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={handleGoogleSignIn}
                className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
              >
                <FaGoogle /> Continue with Google
              </button>
              <button
                onClick={handleFacebookSignIn}
                className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
              >
                <FaFacebook /> Continue with Facebook
              </button>
            </div>

            <button
              onClick={() => setShowSignInModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {showDashboard && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white p-6 rounded-md w-[90%] md:w-[800px] relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowDashboard(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
            <Dashboard />
          </div>
        </div>
      )}

      {/* SIGN-UP MODAL */}
      {showSignUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white p-6 rounded-md w-[90%] md:w-[400px] relative">
            <h2 className="text-2xl font-bold mb-4 text-center">
              Create Account
            </h2>
            <form onSubmit={handleSignUp}>
              <input
                type="text"
                placeholder="Full Name"
                className="w-full mb-4 p-2 border border-gray-300 rounded"
                value={signUpName}
                onChange={(e) => setSignUpName(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full mb-4 p-2 border border-gray-300 rounded"
                value={signUpEmail}
                onChange={(e) => setSignUpEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                className="w-full mb-4 p-2 border border-gray-300 rounded"
                value={signUpPassword}
                onChange={(e) => setSignUpPassword(e.target.value)}
                required
              />

              <button
                type="submit"
                className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition duration-200"
              >
                Sign Up
              </button>
            </form>

            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={handleGoogleSignIn}
                className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
              >
                <FaGoogle /> Continue with Google
              </button>
              <button
                onClick={handleFacebookSignIn}
                className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
              >
                <FaFacebook /> Continue with Facebook
              </button>
            </div>

            <p className="text-sm text-center mt-4">
              Already have an account?{" "}
              <span
                onClick={() => {
                  setShowSignUpModal(false);
                  setShowSignInModal(true);
                }}
                className="text-purple-600 hover:underline cursor-pointer"
              >
                Sign in
              </span>
            </p>

            <button
              onClick={() => setShowSignUpModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;