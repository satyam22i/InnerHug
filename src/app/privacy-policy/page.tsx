export default function PrivacyPolicy() {
    return (
        <div className="max-w-4xl mx-auto py-24 px-4 sm:px-6 lg:px-8 text-gray-300">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-8 font-playfair">
                Privacy Policy
            </h1>

            <div className="space-y-6 text-sm leading-relaxed">
                <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. Information We Collect</h2>
                    <p>
                        When you use InnerHug, we may collect the following types of information:
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li><strong>Personal Information:</strong> Name, email address, age, country and payment information when you subscribe to our services.</li>
                        <li><strong>Usage Data:</strong> Information about how you interact with our AI companions (Buddy, Sage, Mother), including chat logs, timestamps, and preferences. This data is handled with strict confidentiality to improve our services and ensure your safety.</li>
                        <li><strong>Device Information:</strong> Browser type, operating system, and IP address for security and analytics purposes.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. How We Use Your Information</h2>
                    <p>We use the collected information for various purposes, including:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li>To provide and maintain the InnerHug platform.</li>
                        <li>To personalize your experience with our AI companions.</li>
                        <li>To process payments and manage your subscriptions to our premium tiers.</li>
                        <li>To communicate with you regarding updates, support, and promotional offers.</li>
                        <li>To monitor usage and improve the safety and effectiveness of our AI models.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. Data Security and Privacy</h2>
                    <p>
                        Your privacy is our utmost priority. We employ industry-standard encryption and security measures to protect your personal data and chat interactions. We do not sell your personal data to third parties. Access to chat logs is strictly limited and used solely for the purpose of maintaining a safe environment and improving the AI's empathetic responses.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Third-Party Services</h2>
                    <p>
                        We use third-party services, such as payment processors (e.g., Razorpay), to securely handle your transactions. These third parties have access to your Personal Information only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose in accordance with their own privacy policies.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Your Rights</h2>
                    <p>
                        Depending on your location, you may have the right to access, update, or delete the information we have on you. If you wish to exercise these rights or request the deletion of your account and associated chat data, please contact us.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Contact Us</h2>
                    <p>
                        If you have any questions about this Privacy Policy, please contact us at: <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">support@innerhug.in</a>.
                    </p>
                </section>
            </div>
        </div>
    );
}
