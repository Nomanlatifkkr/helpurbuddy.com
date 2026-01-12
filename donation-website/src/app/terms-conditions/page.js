export default function TermsConditions() {
  return (
    <main className="bg-[#fffaf3] min-h-screen py-16 px-4 mt-5">
      <div className="max-w-5xl mx-auto text-gray-800">
        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Terms & Conditions</h1>
          <p className="text-sm text-gray-600"></p>
        </div>

        {/* Intro */}
        <section className="mb-8">
          <p className="mb-4">
            Welcome to HelpUrBuddy Foundation ("we", "our", or "us"). By accessing or using our website and making a donation, you agree to comply with and be bound by the following terms and conditions. Please read them carefully.
          </p>
        </section>

        {/* 1. Acceptance of Terms */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p>
            By using this website, you acknowledge that you have read, understood, and agree to be legally bound by these Terms & Conditions, along with our Privacy Policy and Refund & Cancellation Policy.
          </p>
        </section>

        {/* 2. Use of the Website */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">2. Use of the Website</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              The content on our website is provided for general information and awareness about our charitable initiatives.
            </li>
            <li>
              You agree not to use this site for any unlawful activities, including hacking, spreading harmful content, or misusing our donation systems.
            </li>
            <li>
              We reserve the right to restrict access to any part of the website at our discretion.
            </li>
          </ul>
        </section>

        {/* 3. Donations */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">3. Donations</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              All donations made through our website are voluntary and non-refundable, except in cases mentioned in our Refund & Cancellation Policy.
            </li>
            <li>
              Donations are used solely for the welfare causes and projects we support, such as feeding the homeless, stray animal care, and other social initiatives.
            </li>
            <li>
              We issue receipts for every successful donation. If applicable, tax exemption certificates (under 80G/12A) will also be provided.
            </li>
          </ul>
        </section>

        {/* 4. Intellectual Property */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">4. Intellectual Property</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              All content on this website—including text, images, graphics, and logos—is the intellectual property of HelpUrBuddy Foundation, unless otherwise stated.
            </li>
            <li>
              You may not reproduce, distribute, or use our content for commercial purposes without prior written permission.
            </li>
          </ul>
        </section>

        {/* 5. Third-Party Links */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">5. Third-Party Links</h2>
          <p>
            Our website may contain links to external websites (such as social media or fundraising platforms). These are provided for convenience, and we are not responsible for their content, accuracy, or privacy practices.
          </p>
        </section>

        {/* 6. Limitation of Liability */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">6. Limitation of Liability</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              HelpUrBuddy Foundation does not guarantee that the website will always function without errors or interruptions.
            </li>
            <li>
              We are not liable for any damages, financial or otherwise, that may arise from using our website, making donations, or relying on the information provided.
            </li>
          </ul>
        </section>

        {/* 7. Changes to Terms */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">7. Changes to Terms</h2>
          <p>
            We may update or modify these Terms & Conditions at any time without prior notice. Updated terms will be posted on this page with the revised Effective Date. Continued use of the website after updates indicates your acceptance of the changes.
          </p>
        </section>

        {/* 8. Governing Law */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">8. Governing Law</h2>
          <p>
            These Terms & Conditions are governed by the laws of India, and any disputes shall fall under the jurisdiction of the courts in Durgapur, West Bengal.
          </p>
        </section>

        {/* 9. Contact Us */}
        <section>
          <h2 className="text-xl font-semibold mb-4">9. Contact Us</h2>
          <p className="mb-4">
            For questions or concerns about these Terms & Conditions, please contact us:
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
            <a
              href="tel:+917047247316"
              className="flex items-center gap-3 bg-blue-50 border-l-4 border-blue-500 rounded-lg px-4 py-3 text-blue-700 hover:bg-blue-100 transition"
            >
              <span className="text-lg">📞</span>
              <span className="font-medium">
                Phone: +91 70472 47316
              </span>
            </a>

          
          </div>
        </section>
      </div>
    </main>
  );
}