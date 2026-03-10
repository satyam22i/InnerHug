export default function TermsConditions() {
    return (
        <div className="max-w-4xl mx-auto py-24 px-4 sm:px-6 lg:px-8 text-gray-300">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-8 font-playfair">
                Terms and Conditions
            </h1>

            <div className="space-y-6 text-sm leading-relaxed">
                <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. Acceptance of Terms</h2>
                    <p>
                        By accessing or using the InnerHug website and related services, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our service.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. Description of Service</h2>
                    <p>
                        InnerHug is an AI-powered conversational platform designed to provide an empathetic and non-judgmental space for users to express themselves. The platform offers interaction with various AI personalities, such as Buddy, Sage, and Mother.
                    </p>
                    <p className="mt-4 font-bold text-red-400">
                        Disclaimer: InnerHug is NOT a medical or mental health service. The AI companions are not certified therapists or medical professionals. If you are experiencing a crisis, severe mental health issues, or medical emergencies, please contact emergency services or a qualified professional immediately.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. User Conduct</h2>
                    <p>
                        You agree to use InnerHug responsibly. You may not use the service for any illegal, harmful, or abusive purposes. You are solely responsible for all content and interactions that occur under your account. We reserve the right to suspend or terminate accounts that violate these terms.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Subscriptions and Payments</h2>
                    <p>
                        Access to premium features of InnerHug may require a subscription. Subscriptions are billed on a recurring basis as detailed at the time of purchase. Payments are processed securely via third-party gateways (e.g., Razorpay). You agree to provide accurate billing and contact information.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Intellectual Property</h2>
                    <p>
                        All content, features, and functionality of InnerHug, including text, graphics, logos, and software, are the exclusive property of InnerHug and its licensors and are protected by international copyright, trademark, and other intellectual property laws.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Limitation of Liability</h2>
                    <p>
                        In no event shall InnerHug, its directors, employees, partners, agents, or suppliers, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the service.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">7. Changes to Terms</h2>
                    <p>
                        We may revise these Terms and Conditions from time to time. The most current version will always be on this page. By continuing to access or use InnerHug after revisions become effective, you agree to be bound by the revised terms.
                    </p>
                </section>

            </div>
        </div>
    );
}
