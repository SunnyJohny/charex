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
  const { cookingitems } = useMyContext();
  const swiperRef = useRef(null);

  // ✅ Combine local + context items
  const slides = [foodData[0], ...cookingitems];

  // ✅ Force autoplay to start as soon as component mounts
  useEffect(() => {
    if (swiperRef.current) {
      swiperRef.current.autoplay.start();
    }
  }, [slides]);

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
          delay: 5000, // wait 5s
          disableOnInteraction: false,
        }}
        speed={1500} // fade duration
        loop={true}
        onSwiper={(swiper) => (swiperRef.current = swiper)} // ✅ capture swiper instance
        className="h-96"
      >
        {slides.map((equipment, index) => (
          <SwiperSlide key={equipment.id || index} className="relative group">
            {/* Background Image */}
            <img
              src={equipment.image}
              alt={equipment.name || "slide"}
              className="w-full h-full object-cover"
            />

            {/* Overlay Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 z-10">
              {index === 0 ? (
                <div className="relative text-center">
                  <h1 className="text-white text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg">
                    Welcome to <br />
                    <span className="text-red-600 font-extrabold tracking-wider drop-shadow-md italic funky-font">
                      ImportWithBliss
                    </span>
                  </h1>
                  <p className="text-white text-lg md:text-2xl italic tracking-wide font-medium drop-shadow-md">
                    ...where <span className="text-red-500 font-semibold">quality</span> meets{" "}
                    <span className="text-red-500 font-semibold">affordability</span>.
                  </p>
                </div>
              ) : (
                <h2 className="text-4xl font-extrabold mb-6 leading-tight text-[#de5c50] font-Moserate, sans-serif">
                  {equipment.name}
                </h2>
              )}

              {/* Shop Now Button (not for first slide) */}
              {index !== 0 && (
                <Link to="cookingitems" spy={true} smooth={true} offset={-70} duration={500}>
                  <button className="px-6 py-2 border-2 border-red-500 text-red-500 bg-transparent rounded-full hover:bg-red-500 hover:text-white hover:scale-105 transition-transform duration-300 shadow-md">
                    Shop Now
                  </button>
                </Link>
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Hero;
