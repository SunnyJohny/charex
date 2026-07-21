import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { motion } from "framer-motion";
import { useMyContext } from "../Context/MyContext";
import "swiper/css";
import "swiper/css/autoplay";

const HomeCategorySlider = () => {
  const { setFilterCategory, setStatusFilter, currentCategory, setCurrentCategory } =
    useMyContext();
  const [activeCategory, setActiveCategory] = useState(currentCategory || "");

  // ✅ Updated: Jewellery and watches -> Furniture (and icon updated to furniture)
  const categories = [
    {
      name: "Household appliances",
      icon: "https://img.icons8.com/ios-filled/100/ff6f00/washing-machine.png",
    },
    {
      name: "Perfume",
      icon: "https://img.icons8.com/ios-filled/100/ff6f00/perfume-bottle.png",
    },
    {
      name: "Back to school",
      icon: "https://img.icons8.com/ios-filled/100/ff6f00/school.png",
    },
    {
      name: "Wears",
      icon: "https://img.icons8.com/?size=100&id=10156&format=png&color=FD7E14",
    },
    {
      name: "Furniture",
      icon: "https://img.icons8.com/ios-filled/100/FD7E14/sofa.png",
    },
    {
      name: "Bags/Luggage",
      icon: "https://img.icons8.com/?size=100&id=s8hemyUhjWmK&format=png&color=000000",
    },
    {
      name: "Fashion items",
      icon: "https://img.icons8.com/?size=100&id=FEpUrWZOhjMI&format=png&color=FD7E14",
    },
    {
      name: "Electronics & gadget",
      icon: "https://img.icons8.com/ios-filled/100/ff6f00/smartphone.png",
    },
    {
      name: "Hairs",
      icon: "https://img.icons8.com/?size=100&id=10365&format=png&color=FD7E14",
    },
  ];

  // ✅ Handle category selection
  const handleSelect = (cat) => {
    setActiveCategory(cat);
    setStatusFilter("All");
    setFilterCategory(cat);
    setCurrentCategory(cat); // store globally for CookingItems

    // Smooth scroll to cookingitems section
    const target = document.getElementById("cookingitems");
    if (target) {
      const offset = 100;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div className="mt-2 w-full max-w-6xl mx-auto">
      {/* ====== Swiper Carousel ====== */}
      <div className="rounded-2xl shadow-sm relative">
        <Swiper
          modules={[Autoplay]}
          slidesPerView={3}
          centeredSlides={true}
          spaceBetween={16}
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
          }}
          speed={1000}
          loop={true}
          className="!overflow-hidden px-4 sm:px-6 md:px-8"
        >
          {categories.map((cat, index) => (
            <SwiperSlide key={index}>
              <div
                onClick={() => handleSelect(cat.name)}
                className={`cursor-pointer w-24 sm:w-28 bg-white rounded-xl border shadow-sm flex flex-col items-center justify-center p-3 hover:shadow-md hover:scale-105 transition-transform duration-300 mx-auto ${
                  activeCategory === cat.name
                    ? "border-red-500 ring-2 ring-red-400"
                    : "border-gray-200 hover:border-red-300"
                }`}
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-2">
                  <img
                    src={cat.icon}
                    alt={cat.name}
                    crossOrigin="anonymous"
                    onError={(e) =>
                      (e.target.src =
                        "https://img.icons8.com/ios-filled/100/ff6f00/shop.png")
                    }
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3
                  className="text-xs sm:text-sm font-semibold text-gray-800 text-center truncate w-full"
                  title={cat.name}
                >
                  {cat.name}
                </h3>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* ====== Category Tiles Section ====== */}
      <div className="px-4 sm:px-6 md:px-8 mt-6">
        <div className="bg-red-600 text-white px-6 py-2 rounded-md shadow-md mb-2 text-center font-semibold inline-block">
          All Categories
        </div>

        {/* 3-column tile grid */}
        <div className="grid grid-cols-3 gap-y-0 gap-x-0 sm:gap-x-0">
          {categories.map((cat, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              onClick={() => handleSelect(cat.name)}
              className={`cursor-pointer bg-white rounded-2xl shadow-sm p-4 flex flex-col items-center justify-center text-center border transition-all duration-300 ${
                activeCategory === cat.name
                  ? "border-red-500 ring-2 ring-red-400"
                  : "border-gray-200 hover:border-red-300"
              }`}
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 mb-3 flex items-center justify-center">
                <img
                  src={cat.icon}
                  alt={cat.name}
                  crossOrigin="anonymous"
                  onError={(e) =>
                    (e.target.src =
                      "https://img.icons8.com/ios-filled/100/ff6f00/shop.png")
                  }
                  className="w-full h-full object-contain"
                />
              </div>
              <h3
                className="text-xs sm:text-sm font-semibold text-gray-700 truncate w-full"
                title={cat.name}
              >
                {cat.name}
              </h3>
              <p className="text-[10px] sm:text-xs text-red-600 font-medium mt-1">
                SHOP NOW →
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeCategorySlider;
