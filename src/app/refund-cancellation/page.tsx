import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Refund & Cancellation Policy',
    description: 'InnerHug offers a 7-day no-questions-asked refund policy. Learn about subscription cancellations, refund processing, and eligibility.',
    alternates: { canonical: '/refund-cancellation' },
};

export default function RefundCancellationPolicy() {
    return (
        <div className="max-w-4xl mx-auto py-24 px-4 sm:px-6 lg:px-8 text-gray-300">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-8 font-playfair">
                Refund and Cancellation Policy
            </h1>

            <div className="space-y-6 text-sm leading-relaxed">
                <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. Cancellations</h2>
                    <p>
                        You can cancel your InnerHug premium subscription at any time through your account settings or by contacting our support team.
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li><strong>Monthly Subscriptions:</strong> Cancellations will take effect at the end of your current billing cycle. You will continue to have access to premium features until the cycle ends.</li>
                        <li><strong>Annual Subscriptions:</strong> Cancellations will also take effect at the end of the current annual term.</li>
                    </ul>
                    <p className="mt-2">
                        We do not provide prorated refunds for partial months or unused time upon cancellation.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. Refunds</h2>
                    <p>
                        We offer a 7-day, no-questions-asked refund policy. If you are not satisfied with InnerHug premium features for any reason, you can request a full refund within 7 days of your initial purchase.
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li><strong>How to Request:</strong> Simply contact our support team within 7 days of your transaction.</li>
                        <li><strong>Processing Time:</strong> Once requested, we will process your refund immediately. Please allow 5-7 business days for the funds to appear in your account.</li>
                        <li><strong>Eligibility:</strong> This policy applies to your first subscription charge. Subsequent renewals or purchases outside the 7-day window are generally non-refundable unless resulting from a technical error on our part.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. Refund Processing</h2>
                    <p>
                        Approved refunds will be processed within 5-7 business days and credited back to the original method of payment used during the transaction (via Razorpay or other designated payment providers). It may take additional time for the funds to reflect in your account depending on your bank or credit card issuer.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Changes to This Policy</h2>
                    <p>
                        We reserve the right to modify this Refund and Cancellation Policy at any time. Any changes will be effective immediately upon posting on this page. Your continued use of the service after such changes constitutes acceptance of the new policy.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Contact Us</h2>
                    <p>
                        If you have any questions or concerns regarding our Refund and Cancellation Policy, or if you need to request a refund based on the criteria above, please contact our support team at:
                    </p>
                    <p className="mt-2 font-medium">
                        Email: <a href="mailto:shivam@innerhug.in" className="text-purple-400 hover:underline">shivam@innerhug.in</a>
                    </p>
                </section>
            </div>
        </div>
    );
}
