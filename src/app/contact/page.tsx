import type { Metadata } from "next";
import { Mail, MessageCircle, Bug, Briefcase } from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import { createPageMetadata, getFaqStructuredData } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Contact EliteChain",
  description:
    "Get in touch with EliteChain for support, partnerships, bug reports, press inquiries, or product questions about our AI learning platform.",
  path: "/contact",
  keywords: [
    "EliteChain contact",
    "AI learning platform support",
    "student study app support",
  ],
});

const contacts = [
  {
    icon: Mail,
    title: "General Inquiries",
    email: "hello@elitechain.app",
    desc: "Questions about EliteChain or partnership opportunities.",
  },
  {
    icon: MessageCircle,
    title: "Support",
    email: "support@elitechain.app",
    desc: "Technical issues, account problems, or feature requests.",
  },
  {
    icon: Bug,
    title: "Bug Reports",
    email: "bugs@elitechain.app",
    desc: "Found something broken? Let us know.",
  },
  {
    icon: Briefcase,
    title: "Business & Press",
    email: "press@elitechain.app",
    desc: "Media inquiries, institutional licensing, or API access.",
  },
];

const faqs = [
  { q: "What file formats do you support?", a: "Currently we support PDF files up to 50MB." },
  { q: "Is my uploaded content private?", a: "Yes. All uploaded documents are private and only accessible to you. We use row-level security to ensure data isolation." },
  { q: "How does the AI generate content?", a: "We use Google Gemini to analyze your PDF and generate interactive learning materials tailored to your education level and interests." },
  { q: "Can I delete my data?", a: "Yes. You can delete individual PDFs from your library or delete your entire account from the Settings page." },
];

export default function ContactPage() {
  const faqStructuredData = getFaqStructuredData(faqs);

  return (
    <main className="min-h-screen bg-[#F5F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      <AppNavbar />
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold text-[#1D1D1F] mb-4">Contact Us</h1>
        <p className="text-lg text-[#86868B] mb-12">We&apos;d love to hear from you.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-16">
          {contacts.map((c) => (
            <a
              key={c.email}
              href={`mailto:${c.email}`}
              className="bg-white rounded-2xl p-6 border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300"
            >
              <c.icon className="w-5 h-5 text-indigo-500 mb-3" />
              <h3 className="font-semibold text-[#1D1D1F] mb-1">{c.title}</h3>
              <p className="text-sm text-[#86868B] mb-3">{c.desc}</p>
              <span className="text-sm text-indigo-500 font-medium">{c.email}</span>
            </a>
          ))}
        </div>

        <h2 className="font-display text-2xl font-bold text-[#1D1D1F] mb-6">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((f) => (
            <details key={f.q} className="bg-white rounded-2xl border border-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.06)] group">
              <summary className="px-6 py-4 cursor-pointer font-medium text-[#1D1D1F] select-none list-none flex items-center justify-between">
                {f.q}
                <span className="text-[#86868B] group-open:rotate-45 transition-transform duration-200 text-lg">+</span>
              </summary>
              <p className="px-6 pb-4 text-sm text-[#86868B] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
