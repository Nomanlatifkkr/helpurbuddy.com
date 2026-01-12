export default function RefundPolicy() {
  return (
  <>
    <main className="bg-[#fffaf3] text-gray-800 ">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <p className="text-sm text-gray-500 mb-4">
          Home <span className="mx-1">›</span> Refund & Cancellation Policy
        </p>

        {/* Title */}
        <h1 className="text-3xl font-bold mb-2">Refund & Cancellation Policy</h1>
        <p className="text-sm text-gray-500 mb-10 md:mb-8">
        
        </p>

        {/* Intro */}
        <p className="mb-10 md:mb-8">
          At HelpUrBuddy Foundation, we value the generosity and trust of our donors. Every contribution plays a direct role in supporting our mission of feeding the homeless, caring for stray animals, and helping underprivileged communities.
        </p>

        {/* Section 1: Donation Policy */}
        <section className="mb-15 md:mb-8">
          <h2 className="text-xl font-semibold mb-4">1. Donation Policy</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Once your donation is successfully processed and cleared by the payment gateway, it is immediately allocated to the intended project or cause.</li>
            <li>Due to this real-time allocation, contributions are final and cannot be refunded or cancelled.</li>
            <li>This policy ensures that your contribution reaches those in need without delay.</li>
          </ul>
        </section>

        {/* Section 2: Exceptions */}
        <section className="mb-15 md:mb-8">
          <h2 className="text-xl font-semibold mb-4">2. Exceptions</h2>
          <p className="mb-4">
            Refunds will be considered only under exceptional circumstances, such as:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Duplicate donations made due to technical errors</li>
            <li>Wrong amount entered by the donor due to a transaction mistake</li>
            <li>Payment gateway error resulting in an incorrect or failed deduction</li>
          </ul>
          <p className="mt-4">
            In such cases, the donor must notify us within 7 working days of the transaction with valid proof.
          </p>
        </section>

        {/* Section 3: Request Procedure */}
        <section className="mb-15 md:mb-8">
          <h2 className="text-xl font-semibold mb-4">3. Request Procedure</h2>
          <p className="mb-4">
            If you believe an error has occurred in your donation:
          </p>
          <ol className="list-decimal pl-6 space-y-2">
            <li>Write to us at <a href="mailto:helpurbuddy@gmail.com" className="text-blue-600 hover:underline">helpurbuddy@gmail.com</a> with the following details:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Donor name</li>
                <li>Transaction ID / Payment receipt</li>
                <li>Date of donation</li>
                <li>Amount donated</li>
                <li>Reason for refund request</li>
              </ul>
            </li>
          </ol>
          <p className="mt-4">
            Our finance team will review the request, and if eligible, the refund will be processed to the original payment method within 10–15 business days.
          </p>
        </section>

        {/* Section 4: Tax Exemption Certificates */}
        <section className="mb-15 md:mb-8">
          <h2 className="text-xl font-semibold mb-4">4. Tax Exemption Certificates</h2>
          <p>
            If a donation has already been acknowledged with a tax exemption certificate (if applicable), we cannot issue a refund, as the benefit has already been claimed by the donor.
          </p>
        </section>

        {/* Section 5: Transparency and Support */}
        <section className="mb-15 md:mb-8">
          <h2 className="text-xl font-semibold mb-4">5. Transparency and Support</h2>
          <p className="mb-4">
            HelpUrBuddy Foundation is committed to maintaining the highest standards of transparency in all donation processes. If you have any concerns, doubts, or queries related to your contributions, our support team is always available to assist you.
          </p>
          <p>
            We sincerely appreciate your trust and support in advancing our mission to create meaningful social change. Together, we can ensure that no one sleeps hungry and every stray gets care.
          </p>
        </section>

        {/* Section 6: Contact Us */}
        <section>
          <h2 className="text-xl font-semibold mb-4">6. Contact Us</h2>
          <p className="mb-4">For questions related to our Refund & Cancellation Policy, please contact:</p>
          <div className="bg-white p-6 rounded-md border space-y-2">
            <p className="font-medium">HelpUrBuddy Foundation</p>
            <p>Main Gate, Durgapur, West Bengal, 713203, India</p>
            <p>+91 70472 47316</p>
            <p>
              Email: <a href="mailto:helpurbuddy@gmail.com" className="text-blue-600 hover:underline">helpurbuddy@gmail.com</a>
            </p>
          </div>
        </section>
      </div>
      
    </main>
   
    </>
    
  );
}