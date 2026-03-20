"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "How does 'Zero-Knowledge' verification actually work?",
    answer: "When you upload a digital receipt (.eml), the verification happens locally in your browser. We use DKIM signatures—the same tech that verifies emails are real—to prove the purchase happened. ValidHub only receives a mathematical proof; we never see or store your private receipt data."
  },
  {
    question: "What is an 'Immutable' review?",
    answer: "Immutability means that once a verified review is posted, it cannot be edited, hidden, or deleted by the business. Unlike legacy platforms that allow brands to pay to hide bad feedback, ValidHub ensures the data is etched in code for a 100% honest track record."
  },
  {
    question: "How do you prevent 'Review Bombing' or fake accounts?",
    answer: "We use a Nullifier system. Every receipt generates a unique cryptographic hash. If someone tries to use the same receipt twice or create multiple accounts with one purchase, the system mathematically blocks it. One real purchase equals one real review."
  },
  {
    question: "Is ValidHub free for startups and small businesses?",
    answer: "Yes! We have a Forever Free plan that allows you to claim your profile, manage your product, and invite customers to leave verified reviews. It’s built for founders who want to build trust without legacy platform paywalls."
  },
  {
    question: "Do users have to 'dox' themselves to leave a review?",
    answer: "Never. Users can choose to post Anonymously. Because our verification proves they are a real buyer without needing to reveal their personal email to the business, reviewers can share honest feedback without fear of retaliation."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-5 bg-white">
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className="border border-slate-200 rounded-2xl overflow-hidden transition-all"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-5 text-left bg-white hover:bg-slate-50 transition-colors"
              >
                <span className="font-bold text-slate-800">{faq.question}</span>
                <ChevronDown 
                  className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`} 
                />
              </button>
              <div 
                className={`px-5 overflow-hidden transition-all duration-300 ease-in-out ${
                  openIndex === index ? "max-h-48 pb-5" : "max-h-0"
                }`}
              >
                <p className="text-slate-600 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}