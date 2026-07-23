import {
  FaPhoneAlt,
  FaEnvelope,
  FaTiktok,
  FaWhatsapp,
} from "react-icons/fa";
import { GoLocation } from "react-icons/go";

const Contact = () => {
  return (
    <section id="contact" className="py-8 bg-[#f7f0ff]">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6">
            Contact Us
          </h2>

          <p className="text-sm text-gray-500 mb-2">
            Home &gt;{" "}
            <span className="text-[#7b2cbf] font-bold">
              Contact Us
            </span>
          </p>
        </div>

        <div className="flex justify-center">
          {/* Contact Details Section */}
          <div className="w-full max-w-2xl bg-gradient-to-r from-[#6f249f] to-[#7b2cbf] text-white p-8 rounded-xl shadow-lg">
            <h3 className="text-2xl font-bold mb-4">
              Our Contact Information
            </h3>

            <p className="mb-6 text-purple-100">
              Reach CHAREX through any of the channels below:
            </p>

            <div className="space-y-5">
              {/* Phone Number */}
              <div className="flex items-center">
                <div className="w-11 h-11 flex items-center justify-center bg-white/15 rounded-full mr-4">
                  <FaPhoneAlt className="text-[#55d286] text-xl" />
                </div>

                <a
                  href="tel:+2347064058684"
                  className="hover:text-[#55d286] hover:underline transition-colors duration-300"
                >
                  +234 706 405 8684
                </a>
              </div>

              {/* Email Address */}
              <div className="flex items-center">
                <div className="w-11 h-11 flex items-center justify-center bg-white/15 rounded-full mr-4">
                  <FaEnvelope className="text-[#55d286] text-xl" />
                </div>

                <a
                  href="mailto:charexempire@gmail.com"
                  className="break-all hover:text-[#55d286] hover:underline transition-colors duration-300"
                >
                  charexempire@gmail.com
                </a>
              </div>

              {/* Location */}
              <div className="flex items-center">
                <div className="w-11 h-11 flex-shrink-0 flex items-center justify-center bg-white/15 rounded-full mr-4">
                  <GoLocation className="text-[#55d286] text-2xl" />
                </div>

                <p>
                  No. 44B Lumac Street, Satellite Town, Lagos
                </p>
              </div>

              {/* TikTok */}
              <div className="flex items-center">
                <div className="w-11 h-11 flex items-center justify-center bg-white/15 rounded-full mr-4">
                  <FaTiktok className="text-[#55d286] text-xl" />
                </div>

                <p>@charexempire</p>
              </div>

              {/* WhatsApp */}
              <div className="flex items-center">
                <div className="w-11 h-11 flex items-center justify-center bg-white/15 rounded-full mr-4">
                  <FaWhatsapp className="text-[#55d286] text-2xl" />
                </div>

                <a
                  href="https://wa.me/2347064058684?text=Hello%20CHAREX%2C%20I%20would%20like%20to%20make%20an%20inquiry."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold hover:text-[#55d286] hover:underline transition-colors duration-300"
                >
                  Chat with CHAREX on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;