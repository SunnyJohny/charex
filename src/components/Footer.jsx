import React from "react";
import {
  FaYoutube,
  FaWhatsapp,
  FaFacebook,
  FaLinkedin,
  FaTiktok,
} from "react-icons/fa";

const socialMediaLinks = [
  { name: "YouTube", icon: <FaYoutube />, url: "#" },
  { name: "WhatsApp", icon: <FaWhatsapp />, url: "https://wa.me/2347033389736" },
  { name: "Facebook", icon: <FaFacebook />, url: "https://www.facebook.com/share/1EUAfsyZwv/" },
  { name: "LinkedIn", icon: <FaLinkedin />, url: "#" },
  { name: "TikTok", icon: <FaTiktok />, url: "#" },
];

const quickLinks = [
  { link: "Home", path: "home" },
  { link: "About", path: "about" },
  { link: "Services", path: "services" },
  { link: "Products", path: "products" },
  { link: "Contact", path: "contact" },
];

const handleScrollAdjust = (e, path) => {
  e.preventDefault();
  const target = document.getElementById(path);

  if (target) {
    const offset = 100;
    const elementPosition = target.offsetTop - offset;

    window.scrollTo({
      top: elementPosition,
      behavior: "smooth",
    });
  }
};

const Footer = () => {
  return (
    <footer className="bg-[#181818] text-white py-8 px-4">
      <div className="container mx-auto">

        <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
          
          {/* Quick Links */}
          <div className="text-center lg:text-left">
            <h2 className="text-xl font-bold mb-4">Quick Links</h2>
            <ul className="flex flex-wrap justify-center lg:justify-start gap-6">
              {quickLinks.map(({ link, path }) => (
                <li key={path}>
                  <a
                    href={`#${path}`}
                    onClick={(e) => handleScrollAdjust(e, path)}
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Media */}
          <div className="text-center lg:text-right">
            <h2 className="text-xl font-bold mb-4">Follow Us</h2>
            <div className="flex justify-center lg:justify-end space-x-5 text-xl">
              {socialMediaLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-gray-400 transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-gray-600 pt-4 text-center">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} ImportWithBliss. All rights reserved.
          </p>
          <p className="text-xs italic text-gray-400 mt-2">
            Web Developer: +2348030611606
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
