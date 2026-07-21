import { FaPhoneAlt, FaEnvelope, FaTiktok, FaWhatsapp } from "react-icons/fa";
import { GoLocation } from "react-icons/go";

const Contact = () => {
  return (
    <section id="contact" className="py-8 bg-red-100">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6">
            Contact Us
          </h2>
          <p className="text-sm text-gray-500 mb-2">
            Home &gt;{" "}
            <span className="text-gray-800 font-bold text-red-500">
              Contact Us
            </span>
          </p>
        </div>

        <div className="flex justify-center">
          {/* Contact Details Section */}
          <div className="w-full max-w-2xl bg-red-500 text-white p-8 rounded-md shadow-md">
            <h3 className="text-2xl font-bold mb-4">
              Our Contact Information
            </h3>
            <p className="mb-6">
              Reach us via the channels below:
            </p>

            <div className="space-y-4">
              <div className="flex items-center">
                <FaPhoneAlt className="text-red-100 text-2xl mr-4" />
                <p>0703 338 9736</p>
              </div>

              <div className="flex items-center">
                <FaEnvelope className="text-red-100 text-2xl mr-4" />
                <p>importwithbliss@gmail.com</p>
              </div>

              <div className="flex items-center">
                <GoLocation className="text-red-100 text-2xl mr-4" />
                <p>44 Lumac Street, Satellite Town, Lagos</p>
              </div>

              <div className="flex items-center">
                <FaTiktok className="text-red-100 text-2xl mr-4" />
                <p>@importwithbliss</p>
              </div>

              {/* WhatsApp Section */}
              <div className="flex items-center">
                <FaWhatsapp className="text-red-100 text-2xl mr-4" />
                <a
                  href="https://wa.me/2347033389736?text=Hello%20I%20would%20like%20to%20make%20an%20inquiry."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Chat on WhatsApp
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
