import React, { useState } from "react";

const faqData = [
  {
    question: "What does 'Available' mean?",
    answer:
      "Available items are in stock and ready for immediate purchase and delivery.",
  },
  {
    question: "What does 'Pre-Order' mean?",
    answer:
      "Pre-order items are not yet in stock. You can place an order now, and it will take 2–3 months for the item to arrive after it is purchased and shipped.",
  },
  {
    question: "What is a shipment fee, and why isn’t it added at first?",
    answer:
      "The shipment fee is charged only for pre-ordered goods and is applied when the items are ready for delivery. It isn’t added at the time of order because pre-ordered items aren’t immediately ready, and the shipping cost can only be determined once they are available. You can view and pay the shipment fee in your order dashboard once the items are ready to be shipped.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Delivery takes 2–5 days for available items. Pre-ordered items will be delivered once they arrive at our warehouse.",
  },
  {
    question: "Can I track my order?",
    answer:
      "Yes! Once your order is shipped, we provide a tracking number via email or through your account dashboard.",
  },
  {
    question: "Do you import items directly from suppliers?",
    answer:
      "Yes, we import products directly from our trusted suppliers and distributors to ensure authenticity and quality.",
  },
  {
    question: "Can I get a refund after payment?",
    answer:
      "We only issue refunds if the item you ordered is not available.",
  },
  {
    question: "Do you ship internationally?",
    answer:
      "Yes, we currently ship to the UK and Ghana. More countries will be added soon.",
  },
  {
    question: "How can I contact customer support?",
    answer: (
      <span>
        You can call or WhatsApp <strong>0813 857 5946</strong> to speak with our
        customer care team.
      </span>
    ),
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleAnswer = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-12 bg-gray-50 rounded-2xl shadow-md">
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
        Frequently Asked Questions
      </h2>
      <div className="space-y-4">
        {faqData.map((item, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-xl bg-white shadow-sm"
          >
            <button
              onClick={() => toggleAnswer(index)}
              className="w-full text-left p-4 flex justify-between items-center font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              {item.question}
              <span className="ml-2 text-gray-500">
                {openIndex === index ? "−" : "+"}
              </span>
            </button>
            {openIndex === index && (
              <div className="p-4 pt-0 text-gray-600 border-t border-gray-200">
                {item.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
