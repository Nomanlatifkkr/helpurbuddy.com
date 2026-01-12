import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#fdf6ed] px-6 py-16 mt-15">
      <div className="max-w-5xl mx-auto bg-[#fdf6ed] text-black">

        {/* Title */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
          <p className="text-sm text-gray-600">Effective Date: 29/08/2025</p>
        </div>

        {/* Introduction */}
        <section className="mb-8">
          <p className="mb-4 text-sm leading-relaxed">
            At HelpUrBuddy Foundation, we deeply respect your right to privacy and are committed to protecting any personal information you share with us. This Privacy Policy outlines in detail how we collect, use, store, and safeguard your data when you visit our website, donate to our initiatives, or otherwise engage with our services.
          </p>
          <p className="text-sm leading-relaxed">
            By accessing our website helpurbuddy.org or contributing to our campaigns, you agree to the practices described in this policy.
          </p>
        </section>

        {/* 1. Information We Collect */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">1. Information We Collect</h2>
          <p className="mb-4 text-sm leading-relaxed">
            We collect different types of information to provide better services and to ensure a secure and personalized experience for you.
          </p>

          <h3 className="font-medium mb-2 text-lg">a) Personal Identification Information</h3>
          <p className="mb-3 text-sm leading-relaxed">
            When you voluntarily interact with us (for example, by donating, subscribing, or filling out a form), we may collect:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-1 text-sm">
            <li>Full name</li>
            <li>Email address</li>
            <li>Mobile number</li>
            <li>Billing address or postal address</li>
            <li>Payment details (only through secure payment gateways; we never store your card or bank details)</li>
            <li>Donation history and preferences</li>
          </ul>

          <h3 className="font-medium mb-2 text-lg">b) Non-Personal Information</h3>
          <p className="mb-3 text-sm leading-relaxed">
            This includes details that do not personally identify you but help us understand visitor behavior:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-1 text-sm">
            <li>IP address</li>
            <li>Browser type and version</li>
            <li>Device information (desktop, mobile, tablet)</li>
            <li>Pages visited, time spent on pages, and navigation patterns</li>
            <li>Referring websites or search engines used to reach our site</li>
          </ul>

          <h3 className="font-medium mb-2 text-lg">c) Cookies and Tracking Technologies</h3>
          <p className="mb-3 text-sm leading-relaxed">
            Cookies are small files stored on your device to make your experience smoother. We use:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Essential cookies to ensure donations and core features work</li>
            <li>Analytics cookies (e.g., Google Analytics) to understand user behaviour</li>
            <li>Functional cookies to remember your settings and preferences</li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed">
            You can manage or disable cookies in your browser settings, though some parts of the site may not function properly without them.
          </p>
        </section>

        {/* 2. How We Use the Information */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">2. How We Use the Information</h2>
          <p className="mb-3 text-sm leading-relaxed">
            We use the data we collect to:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Process donations and issue receipts immediately</li>
            <li>Communicate impact updates, newsletters, or appeals for support</li>
            <li>Share personalized reports, photos, and videos of the beneficiaries you helped</li>
            <li>Improve the design, security, and performance of our website</li>
            <li>Conduct audits, record-keeping, and legal compliance checks</li>
            <li>Detect, prevent, and investigate fraudulent or unauthorized activities</li>
            <li>Respond to your queries, concerns, or support requests</li>
          </ul>
        </section>

        {/* 3. Sharing and Disclosure of Information */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">3. Sharing and Disclosure of Information</h2>
          <p className="mb-4 text-sm leading-relaxed">
            We respect your privacy and never sell, rent, or trade your personal data. Your information may be shared only under these circumstances:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>With Service Providers:</strong> Such as payment processors, IT support, or email delivery services, who are contractually obligated to protect your data.
            </li>
            <li>
              <strong>For Legal Reasons:</strong> If required by law, regulation, or valid legal request from authorities.
            </li>
            <li>
              <strong>With Your Consent:</strong> For example, if you allow us to feature your testimonial, name, or story on our website or social media.
            </li>
            <li>
              <strong>Organizational Changes:</strong> In the unlikely event of a merger, restructuring, or transfer of activities, your data will remain protected under this policy.
            </li>
          </ul>
        </section>

        {/* 4. Data Retention */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">4. Data Retention</h2>
          <p className="mb-3 text-sm leading-relaxed">
            We retain your data only as long as it serves the purpose for which it was collected:
          </p>
          <ul className="list-disc pl-6 mb-3 space-y-1 text-sm">
            <li>Donation records are maintained for accounting and legal compliance.</li>
            <li>Contact details are stored for as long as you wish to receive updates.</li>
            <li>Usage data (like analytics) is generally kept for shorter periods.</li>
          </ul>
          <p className="text-sm leading-relaxed">
            When data is no longer needed, we securely delete, anonymize, or archive it.
          </p>
        </section>

        {/* 5. Data Security */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">5. Data Security</h2>
          <p className="mb-3 text-sm leading-relaxed">
            We implement strong administrative, technical, and physical safeguards to protect your personal data against loss, misuse, unauthorized access, alteration, or destruction.
          </p>
          <p className="mb-3 text-sm leading-relaxed">
            Examples include:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-1 text-sm">
            <li>SSL encryption on our website</li>
            <li>Secure payment gateways (such as Razorpay, PayU, etc.)</li>
            <li>Restricted access to donor data by authorized staff only</li>
            <li>Regular monitoring and security checks</li>
          </ul>
          <p className="text-sm leading-relaxed">
            However, no method of transmission over the Internet is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
          </p>
        </section>

        {/* 6. Your Rights */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">6. Your Rights</h2>
          <p className="mb-3 text-sm leading-relaxed">
            As a supporter of HelpUrBuddy Foundation, you have the right to:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-1 text-sm">
            <li>Request access to the personal data we hold about you</li>
            <li>Ask for correction of any inaccuracies in your information</li>
            <li>Request deletion of your personal information (except where legally required to retain it)</li>
            <li>Opt out of receiving emails, newsletters, or promotional messages</li>
            <li>Withdraw consent for us to use your information, wherever applicable</li>
          </ul>
          <p className="text-sm leading-relaxed">
            To exercise these rights, please contact us using the details provided below.
          </p>
        </section>

        {/* 7. Third-Party Links */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">7. Third-Party Links</h2>
          <p className="text-sm leading-relaxed">
            Our website may link to other websites such as social media pages, fundraising platforms, or partner organizations. Please note that we are not responsible for the privacy policies or practices of these third-party sites. We encourage you to review their policies before sharing any personal information.
          </p>
        </section>

        {/* 8. Updates to This Privacy Policy */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">8. Updates to This Privacy Policy</h2>
          <p className="text-sm leading-relaxed">
            We may revise this Privacy Policy from time to time to reflect changes in law, technology, or our operational practices. Any updates will be posted on this page with a new "Last Updated" date. If the changes are significant, we may also notify you by email or through a prominent notice on our homepage.
          </p>
        </section>

        {/* 9. Contact Us */}
        <section className="mt-10">
          <h2 className="text-2xl font-semibold mb-2 text-black">
            9. Contact Us
          </h2>

          <p className="text-sm text-gray-700 mb-6">
            For questions, concerns, or requests regarding your personal data or this Privacy Policy, please contact us at:
          </p>

          <div className="space-y-4 max-w-md">

            {/* Address */}
            <div className="flex items-start gap-3 bg-blue-50 border-l-4 border-blue-500 rounded-lg px-4 py-3 text-blue-700">
              <span className="text-lg mt-1">📍</span>
              <div>
                <span className="font-medium block">HelpUrBuddy Foundation</span>
                <span className="text-sm block">Main Gate, Durgapur, West Bengal, 713203, India</span>
              </div>
            </div>

            {/* Email */}
            <a
              href="mailto:helpurbuddy@gmail.com"
              className="flex items-center gap-3 bg-blue-50 border-l-4 border-blue-500 rounded-lg px-4 py-3 text-blue-700 hover:bg-blue-100 transition"
            >
              <span className="text-lg">📧</span>
              <span className="font-medium">
                Email: helpurbuddy@gmail.com
              </span>
            </a>

            {/* Call */}
            <Link
              href="tel:+917047247316"
              className="flex items-center gap-3 bg-blue-50 border-l-4 border-blue-500 rounded-lg px-4 py-3 text-blue-700 hover:bg-blue-100 transition"
            >
              <span className="text-lg">📞</span>
              <span className="font-medium">
                Phone: +91 70472 47316
              </span>
            </Link>

           

          </div>
        </section>

      </div>
    </div>
  );
}