import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Learn how InnerHug uses cookies to keep you logged in, enhance your experience, and measure performance.',
  alternates: { canonical: '/cookies' },
};

export default function CookiesPolicy() {
    return (
        <div className="max-w-4xl mx-auto py-24 px-4 sm:px-6 lg:px-8 text-gray-300">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-8 font-playfair">
                Cookies Policy
            </h1>

            <div className="space-y-6 text-sm leading-relaxed">
                <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. What Are Cookies?</h2>
                    <p>
                        Cookies are small text files stored on your device when you visit our website. They help us remember your preferences, keep you logged in securely, and understand how you interact with InnerHug. This allows us to improve the site and provide a better, more personalized experience.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. How We Use Cookies</h2>
                    <p>We use cookies for the following purposes:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li><strong>Essential Cookies:</strong> These are strictly necessary to provide the services available through our platform and to use some of its features. For example, they allow you to log in to secure areas of the site. Our platform relies heavily on secure authentication (e.g., via NextAuth or Clerk) which requires these cookies to function.</li>
                        <li><strong>Analytics Cookies:</strong> We use these cookies to understand how visitors use our site, track traffic patterns, and identify areas for improvement. This data helps us refine the User Interface and the AI companions' responses over time.</li>
                        <li><strong>Performance Cookies:</strong> These help us ensure the platform remains fast and responsive by monitoring load times and system health.</li>
                        <li><strong>Functional Cookies:</strong> These are used to remember your choices, such as your selected AI companion or interface preferences (like light/dark mode if applicable), simplifying your interactions on subsequent visits.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. Third-Party Cookies</h2>
                    <p>
                        Some of the cookies on our site are placed by third-party services that we use to enhance your experience. For instance:
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-2">
                        <li><strong>Payment Gateways (e.g., Razorpay):</strong> May use cookies to securely track and process your transactions.</li>
                        <li><strong>Authentication Providers:</strong> If you log in via Google or other social platforms, they will set cookies to manage your session securely.</li>
                        <li><strong>Analytics Providers:</strong> Services like Google Analytics or PostHog may use cookies to gather anonymous aggregated usage data.</li>
                    </ul>
                    <p className="mt-2">
                        We do not control these third-party cookies, and you should review their respective privacy and cookie policies for more information.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Managing Your Cookie Preferences</h2>
                    <p>
                        Most web browsers allow you to control cookies through their settings preferences. You can configure your browser to accept or reject all cookies, or notify you when a cookie is set. However, if you choose to reject essential cookies, you may not be able to use certain features of InnerHug, such as logging into your account or maintaining a consistent chat session.
                    </p>
                    <p className="mt-2">
                        To find out more about cookies, including how to see what cookies have been set and how to manage and delete them, visit <a href="https://www.allaboutcookies.org/" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">www.allaboutcookies.org</a>.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Updates to this Policy</h2>
                    <p>
                        We may update this Cookies Policy occasionally to reflect changes in our practices or for other operational, legal, or regulatory reasons. We encourage you to revisit this page periodically to stay informed about our use of cookies.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Contact Us</h2>
                    <p>
                        If you have questions about our use of cookies, please contact us at: <a href="mailto:innerhug15@gmail.com" className="text-purple-400 hover:underline">innerhug15@gmail.com</a>.
                    </p>
                </section>
            </div>
        </div>
    );
}
