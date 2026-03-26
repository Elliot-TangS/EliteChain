import type { Metadata } from "next";
import AppNavbar from "@/components/layout/AppNavbar";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "Read how EliteChain collects, processes, stores, and protects personal data and uploaded learning materials.",
  path: "/privacy",
  index: false,
});

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#F5F5F7]">
      <AppNavbar />
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold text-[#1D1D1F] mb-8">Privacy Policy</h1>
        <p className="text-sm text-[#86868B] mb-12">Last updated: March 14, 2026</p>

        <div className="space-y-8 text-[#1D1D1F]/80 text-[15px] leading-[1.8]">
          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">1. Information We Collect</h2>
            <p>When you use EliteChain, we collect information you provide directly, such as your name, email address, education level, learning preferences, and uploaded PDF documents. We also automatically collect usage data including pages viewed, quiz scores, and interaction patterns to improve your learning experience.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">2. How We Use Your Information</h2>
            <p>We use your information to personalize your learning experience through AI-generated content tailored to your education level and interests. Your uploaded documents are processed to create interactive learning materials. We use analytics data to improve our platform and track your learning progress.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">3. AI Processing</h2>
            <p>Your uploaded PDFs are processed using Google Gemini AI to generate learning content. Document text is sent to AI services for content generation only and is not used to train AI models. Generated content is cached in our database to improve loading times.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">4. Data Storage</h2>
            <p>Your data is stored securely using Supabase (PostgreSQL) with row-level security policies ensuring you can only access your own data. PDF files are stored in encrypted cloud storage. Authentication is handled by Clerk, a third-party authentication provider.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">5. Data Sharing</h2>
            <p>We do not sell your personal information. We share data only with service providers necessary to operate the platform: Clerk (authentication), Supabase (database), and Google (AI processing). Each provider has their own privacy policies governing data handling.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">6. Your Rights</h2>
            <p>You can export your learning data, delete your account and all associated data, or modify your profile information at any time through the Settings page. For data deletion requests, contact us at the email below.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">7. Cookies</h2>
            <p>We use essential cookies for authentication and session management. Analytics cookies help us understand how the platform is used. You can manage cookie preferences through the cookie banner displayed on your first visit.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1D1D1F] mb-3">8. Contact</h2>
            <p>For privacy-related questions, contact us at <a href="mailto:privacy@elitechain.app" className="text-indigo-500 hover:text-indigo-600 underline">privacy@elitechain.app</a>.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
