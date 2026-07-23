import React, { useRef, useEffect } from "react";
import { Link } from "react-scroll";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

import foodData from "../data/foodData";
import { useMyContext } from "../Context/MyContext";

const Hero = () => {
  const { cookingitems = [] } = useMyContext();
  const swiperRef = useRef(null);

  // Combine local and context items
  const slides = [foodData[0], ...cookingitems].filter(Boolean);

  // Force autoplay to start as soon as the component mounts
  useEffect(() => {
    if (
      swiperRef.current &&
      swiperRef.current.autoplay &&
      typeof swiperRef.current.autoplay.start === "function"
    ) {
      swiperRef.current.autoplay.start();
    }
  }, [slides.length]);

  return (
    <div className="relative" id="home">
      {/* Image Slider */}
      <Swiper
        modules={[Autoplay, EffectFade]}
        spaceBetween={0}
        slidesPerView={1}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        speed={1500}
        loop={slides.length > 1}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        className="h-96"
      >
        {slides.map((equipment, index) => (
          <SwiperSlide
            key={equipment?.id || index}
            className="relative group"
          >
            {/* Background Image */}
            <img
              src={equipment?.image}
              alt={equipment?.name || "CHAREX slide"}
              className="w-full h-full object-cover"
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/30" />

            {/* Overlay Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 z-10">
              {index === 0 ? (
                <div className="relative text-center">
                  <h1 className="text-white text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg">
                    Welcome to <br />
                    <span className="text-[#7b2cbf] font-extrabold tracking-wider drop-shadow-md italic funky-font">
                      CHAREX
                    </span>
                  </h1>

                  <p className="text-white text-lg md:text-2xl italic tracking-wide font-medium drop-shadow-md">
                    Shop
                    <span className="text-[#45c46f] font-semibold">
                      {" "}Smart.
                    </span>
                    {" "}Save
                    <span className="text-[#45c46f] font-semibold">
                      {" "}More.
                    </span>
                    {" "}Smile
                    <span className="text-[#45c46f] font-semibold">
                      {" "}More.
                    </span>
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-[#7b2cbf] drop-shadow-lg text-center">
                    {equipment?.name}
                  </h2>

                  <Link
                    to="cookingitems"
                    spy={true}
                    smooth={true}
                    offset={-70}
                    duration={500}
                  >
                    <button
                      type="button"
                      className="px-8 py-3 bg-[#7b2cbf] text-white rounded-full font-semibold shadow-lg hover:bg-[#6622a3] hover:scale-105 transition-all duration-300"
                    >
                      Shop Now
                    </button>
                  </Link>
                </>
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Hero;