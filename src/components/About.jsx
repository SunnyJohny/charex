import React from "react";
import { motion } from "framer-motion";
import {
  FaTruck,
  FaStore,
  FaHandshake,
  FaBoxOpen,
  FaShoppingBasket,
} from "react-icons/fa";
import { useMyContext } from "../Context/MyContext";

const servicesData = [
  {
    icon: FaTruck,
    title: "Swift Delivery",
    description: "We import and deliver quality products directly to your doorstep.",
  },
  {
    icon: FaStore,
    title: "Wholesale & Retail",
    description: "Supplying both individuals and businesses with reliable products at affordable prices.",
  },
  {
    icon: FaHandshake,
    title: "Corporate Supply",
    description: "Your reliable partner for bulk product supplies to hotels, restaurants, and caterers.",
  },
  {
    icon: FaBoxOpen,
    title: "Quality Products",
    description: "Only top-grade, durable products you can trust.",
  },
  {
    icon: FaShoppingBasket,
    title: "Affordable Pricing",
    description: "Premium products at prices that suit every budget.",
  },
];

const iconAnimations = [
  { animate: { x: [0, -10, 10, -10, 10, 0], transition: { repeat: Infinity, duration: 2 } } },
  { animate: { y: [0, -10, 0], transition: { repeat: Infinity, duration: 1.5 } } },
  { animate: { scale: [1, 1.2, 1], transition: { repeat: Infinity, duration: 1.8 } } },
  { animate: { rotate: [0, 10, -10, 10, -10, 0], transition: { repeat: Infinity, duration: 2.5 } } },
  { animate: { opacity: [0.8, 1, 0.8], y: [0, -5, 0], transition: { repeat: Infinity, duration: 2.2 } } },
];

const AboutUs = () => {
  const { comments } = useMyContext();

  return (
    <section
      id="about"
      className="bg-white text-gray-800 py-12 px-5 md:px-20"
    >
      {/* Title Section */}
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-extrabold text-gray-800 mb-4 tracking-tight">
          About Import With Bliss
        </h2>
        <p className="text-sm text-gray-500">
          Home &gt; <span className="text-red-500 font-bold">About Us</span>
        </p>
      </div>

      {/* Main Info Section */}
      <div className="grid lg:grid-cols-2 gap-8 items-center mb-12">
        {/* Image */}
        <div>
          <img
            src="/images/IMG-20250930-WA0043.jpg"
            alt="About Import With Bliss"
            className="w-full h-auto rounded-lg shadow-lg object-cover"
          />
        </div>

        {/* Description */}
        <div>
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            <strong className="text-red-500">Import With Bliss</strong> is your trusted
            source for premium products. We specialize in importing,
            supplying, and delivering durable items designed to meet everyday
            and business needs.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            From households to hotels and restaurants, our mission is to provide
            affordable, high-quality products while ensuring a smooth and
            professional supply experience. We don’t just deliver items — we
            deliver reliability and satisfaction.
          </p>
          <p className="text-lg text-red-600 font-semibold italic">
            ...where quality meets affordability.
          </p>
        </div>
      </div>

      {/* Services */}
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold mb-6">Our Services</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {servicesData.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <div key={index} className="bg-white shadow-md rounded-lg p-6">
                <motion.div
                  className="flex justify-center mb-4"
                  animate={iconAnimations[index % iconAnimations.length].animate}
                >
                  <IconComponent size={40} className="text-red-500" />
                </motion.div>
                <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vision & Mission Section */}
      <h3 className="text-3xl font-bold text-gray-900 text-center uppercase tracking-wide mb-8">
        Our Vision & Mission
      </h3>
      <div>
        <h4 className="text-2xl font-semibold text-gray-800 mb-4">Vision</h4>
        <p className="text-lg text-gray-700 bg-gradient-to-r from-gray-100 via-gray-50 to-gray-100 p-4 border-l-4 border-gray-800 rounded-lg shadow-md mb-8">
          To be the leading brand in product importation and supply,
          making quality products accessible to every home and business.
        </p>

        <h4 className="text-2xl font-semibold text-gray-800 mb-4">Mission</h4>
        <p className="text-lg text-gray-700 bg-gradient-to-r from-gray-100 via-gray-50 to-gray-100 p-4 border-l-4 border-gray-800 rounded-lg shadow-md">
          To provide durable, affordable, and stylish products with
          seamless delivery services, ensuring customer satisfaction and trust
          in every transaction.
        </p>
      </div>

      {/* Testimonials Section
      <div id="testimonials">
        <h3 className="text-2xl font-bold text-gray-800 text-center uppercase tracking-wide m-8">
          What Our Clients Say
        </h3>

        {comments.length === 0 ? (
          <p className="text-center text-gray-500">No testimonials yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {comments.map((comment, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                <img
                  src={comment.photoURL || "/images/default-user.jpg"}
                  alt={comment.name || "Anonymous"}
                  className="w-16 h-16 rounded-full object-cover mb-4"
                />
                <p className="text-gray-700 italic mb-4">“{comment.text}”</p>
                <h4 className="text-lg font-semibold text-gray-800">
                  {comment.name || "Anonymous"}
                </h4>
                {comment.phone && (
                  <p className="text-sm text-gray-600">📞 {comment.phone}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div> */}
    </section>
  );
};

export default AboutUs;
