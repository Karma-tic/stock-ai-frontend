import SEO from './SEO';
import PageLayout from './PageLayout';

export default function TermsOfService() {
  return (
    <PageLayout>
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <SEO title="Terms & Conditions | Stock AI by BytePlay" description="The terms and conditions for using Stock AI by BytePlay Technologies, an educational research tool for NSE-listed companies. Not investment advice." canonicalPath="/terms" />
      <h1 className="text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl mb-2">Terms &amp; Conditions</h1>
      <p className="text-muted text-sm mb-8">Last updated: May 2026 | BytePlay Technologies</p>

      {[
        {
          title: "1. Acceptance of Terms",
          content: "By accessing or using Stock AI at byteplay.org, you agree to be bound by these Terms and Conditions. If you do not agree, please discontinue use immediately."
        },
        {
          title: "2. Service Description",
          content: "Stock AI is an AI-powered educational platform that provides stock market data, AI-generated analysis, and portfolio tracking tools for Indian NSE/BSE markets. All content is for educational and informational purposes only."
        },
        {
          title: "3. Educational Disclaimer",
          content: "Stock AI is NOT a SEBI-registered investment advisor. All AI-generated research summaries and evidence points are for educational purposes only. Stock AI does not give buy or sell recommendations or price targets. They do not constitute financial advice. Past performance is not indicative of future results."
        },
        {
          title: "4. User Responsibilities & No Warranty",
          content: "You must be at least 18 years of age to use this service. You are solely responsible for all investment decisions made using information from this platform. Never invest money you cannot afford to lose. Always consult a qualified SEBI-registered financial advisor before investing. The platform is provided 'as is' without warranty of any kind, either express or implied, including without limitation warranties of accuracy, completeness, or fitness for a particular purpose."
        },
        {
          title: "5. Subscription & Payments",
          content: "Pro subscriptions are billed monthly via Razorpay. Your subscription renews automatically unless cancelled. You may cancel at any time from your account settings. All payments are processed securely by Razorpay."
        },
        {
          title: "6. Limitation of Liability",
          content: "BytePlay Technologies and Stock AI shall not be liable for any financial losses, damages, or consequences arising from use of this platform. Use at your own risk."
        },
        {
          title: "7. Intellectual Property",
          content: "All content, design, and software on this platform is owned by BytePlay Technologies. You may not reproduce, distribute, or create derivative works without written permission."
        },
        {
          title: "8. Modifications",
          content: "We reserve the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms."
        },
        {
          title: "9. Contact",
          content: "For any queries regarding these terms, contact us at contact@karmatix.in."
        },
      ].map(section => (
        <div key={section.title} className="mb-6">
          <h2 className="text-ink font-semibold text-lg mb-2">{section.title}</h2>
          <p className="text-muted leading-relaxed">{section.content}</p>
        </div>
      ))}
    </div>
    </PageLayout>
  );
}