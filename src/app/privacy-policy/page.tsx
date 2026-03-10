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
                        <li>
                            <strong>Usage Data:</strong> Metadata about your interactions with our AI companions (Buddy, Sage, Mother) — such as session timestamps and feature usage — for the purpose of improving our services. 
                            <strong> Your actual chat messages are end-to-end encrypted and are never accessible to InnerHug, its employees, or any third party.</strong>
                        </li>
                        <li><strong>Device Information:</strong> Browser type, operating system, and IP address for security and analytics purposes.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. How We Use Your Information</h2>
                    <p>We use the collected information for various purposes, including:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li>To provide and maintain the InnerHug platform.</li>
                        <li>To personalize your experience with our AI companions based on your preferences and settings (not your chat content).</li>
                        <li>To process payments and manage your subscriptions to our premium tiers.</li>
                        <li>To communicate with you regarding updates, support, and promotional offers.</li>
                        <li>To monitor anonymized usage patterns and improve the safety and effectiveness of our AI models.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. End-to-End Encryption & Chat Privacy</h2>
                    <p>
                        Your conversations on InnerHug are protected by <strong>end-to-end encryption (E2EE)</strong>. This means:
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li>Your chat messages are encrypted on your device before being transmitted and can only be decrypted by you.</li>
                        <li><strong>InnerHug and its developers have zero access to the content of your conversations.</strong> We cannot read, review, or retrieve your chats — not even for support or safety purposes.</li>
                        <li>No third party, including our cloud infrastructure providers, can access your plaintext chat messages.</li>
                        <li>Because of this zero-knowledge architecture, we are technically unable to recover lost chat history on your behalf.</li>
                    </ul>
                    <p className="mt-3">
                        We employ industry-standard encryption and security measures to protect your personal account data as well. We do not sell your personal data to third parties.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Third-Party Services</h2>
                    <p>
                        We use third-party services, such as payment processors (e.g., Razorpay), to securely handle your transactions. These third parties have access to your Personal Information only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose in accordance with their own privacy policies. Third-party services never have access to your encrypted chat content.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Your Rights</h2>
                    <p>
                        Depending on your location, you may have the right to access, update, or delete the information we have on you. If you wish to exercise these rights or request the deletion of your account and associated data, please contact us. Please note that because all chat messages are end-to-end encrypted, we are unable to access or provide copies of your conversation history — only you hold the decryption keys.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Contact Us</h2>
                    <p>
                        If you have any questions about this Privacy Policy, please contact us at:{" "}
                        <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                            support@innerhug.in
                        </a>.
                    </p>
                </section>
            </div>
        </div>
    );
}