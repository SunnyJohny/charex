import React from "react";
import { motion } from "framer-motion";
import {
  FaTruck,
  FaUtensils,
  FaCalendarAlt,
  FaConciergeBell,
  FaPizzaSlice,
  FaShoppingBasket,
} from "react-icons/fa";
import { useMyContext } from "../Context/MyContext";// ✅ global context

const servicesData = [
  {
    icon: FaTruck,
    title: "Fast Delivery",
    description: "Swift and reliable delivery service, right to your doorstep.",
  },
  {
    icon: FaCalendarAlt,
    title: "Bulk Orders",
    description: "Plan and book deliveries for your business or events.",
  },
  {
    icon: FaConciergeBell,
    title: "Personal Assistance",
    description: "Dedicated support to handle your import and supply needs.",
  },
  {
    icon: FaPizzaSlice,
    title: "Custom Requests",
    description: "Order tailored packages to fit your unique requirements.",
  },
  {
    icon: FaShoppingBasket,
    title: "Wholesale Supply",
    description: "Affordable wholesale prices for kitchen utensils and more.",
  },
  {
    icon: FaUtensils,
    title: "Product Variety",
    description: "Explore our wide range of imported kitchen essentials.",
  },
];

const iconAnimations = [
  { animate: { x: [0, -10, 10, 0], transition: { repeat: Infinity, duration: 2 } } },
  { animate: { y: [0, -8, 0], transition: { repeat: Infinity, duration: 1.8 } } },
  { animate: { scale: [1, 1.2, 1], transition: { repeat: Infinity, duration: 2 } } },
  { animate: { rotate: [0, 8, -8, 0], transition: { repeat: Infinity, duration: 2.5 } } },
  { animate: { y: [0, 6, 0], transition: { repeat: Infinity, duration: 2.2 } } },
  { animate: { opacity: [0.8, 1, 0.8], transition: { repeat: Infinity, duration: 2.3 } } },
];

// scroll animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const AboutUs = () => {
  const { comments } = useMyContext();

  return (
    <section id="about" className="bg-gray-50 py-12 px-4 sm:px-8 lg:px-16 scroll-mt-24">
      <div className="container mx-auto max-w-7xl">
        
        {/* Title */}
        <motion.div
          className="mb-10 text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
            About Us
          </h2>
          <p className="text-sm text-gray-500">
            Home &gt; <span className="text-indigo-600 font-bold">About Us</span>
          </p>
        </motion.div>

        {/* Intro Section */}
        <div className="grid lg:grid-cols-2 gap-10 items-center mb-14">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <img
              src="/images/about-import.jpg"
              alt="Import With Bliss"
              className="w-full h-auto rounded-lg shadow-lg object-cover"
            />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              <strong className="text-blue-600">Import With Bliss</strong> is your trusted partner in delivering premium kitchen utensils and imported essentials at very affordable prices.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              We don’t just import — we deliver with care, professionalism, and a promise of reliability, so you can focus on enjoying quality products that make everyday living easier.
            </p>
          </motion.div>
        </div>

        {/* Services */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <h3 className="text-2xl font-bold text-gray-800 text-center uppercase tracking-wide mb-8">
            Our Services
          </h3>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {servicesData.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                className="bg-white shadow-md rounded-lg p-6 text-center space-y-4 hover:shadow-xl transition"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <motion.div className="flex justify-center" animate={iconAnimations[index].animate}>
                  <Icon size={40} className="text-brightColor" />
                </motion.div>
                <h2 className="text-xl font-bold">{service.title}</h2>
                <p className="text-gray-600">{service.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Testimonials */}
        <motion.div
          id="testimonials"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <h3 className="text-2xl font-bold text-gray-800 text-center uppercase tracking-wide mb-8">
            What Our Clients Say
          </h3>

          {comments.length === 0 ? (
            <p className="text-center text-gray-500">No testimonials yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {comments.map((comment, index) => (
                <motion.div
                  key={index}
                  className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                >
                  <img
                    src={comment.photoURL || "/images/default-user.jpg"}
                    alt={comment.name || "Anonymous"}
                    className="w-16 h-16 mx-auto rounded-full object-cover mb-4"
                  />
                  <p className="text-gray-700 italic mb-4">“{comment.text}”</p>
                  <h4 className="text-lg font-semibold text-gray-800">
                    {comment.name || "Anonymous"}
                  </h4>
                  {comment.phone && (
                    <p className="text-sm text-gray-600">📞 {comment.phone}</p>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default AboutUs;
