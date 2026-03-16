'use client';

import GlobalHeader from '@/components/GlobalHeader';
import Link from 'next/link';

export default function TermsConditions() {
    return (
        <div className="min-h-screen bg-[#0a0710] text-gray-300">
            <GlobalHeader />
            <div className="max-w-4xl mx-auto py-20 px-4 sm:px-6 lg:px-8">

                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-2 font-playfair">
                    Terms and Conditions
                </h1>
                <p className="text-white/30 text-sm mb-10">
                    <strong className="text-white/50">Last Updated:</strong> 16 March 2025
                </p>

                <div className="space-y-10 text-sm leading-relaxed">

                    {/* 1 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. Acceptance of Terms</h2>
                        <p>
                            By accessing or using the InnerHug website and related services, you agree to be bound by
                            these Terms and Conditions and our{' '}
                            <Link href="/privacy-policy" className="text-purple-400 hover:underline">Privacy Policy</Link>.
                            If you do not agree with any part of these terms, you must not use our service.
                        </p>
                    </section>

                    {/* 2 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. Description of Service</h2>
                        <p>
                            InnerHug is an AI-powered conversational platform designed to provide an empathetic and
                            non-judgmental space for users to express themselves. The platform offers interaction with
                            various AI companions — Buddy, Sage, and Mother — as well as an Anonymous Community
                            posting feature.
                        </p>
                        <div className="mt-4 p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                            <p className="font-bold text-red-400 mb-1">⚠ Important Disclaimer</p>
                            <p>
                                InnerHug is <strong>NOT</strong> a medical or mental health service. Our AI companions are
                                not certified therapists or medical professionals. If you are experiencing a crisis, severe
                                mental health issues, or a medical emergency, please contact emergency services or a
                                qualified professional immediately.
                            </p>
                        </div>
                    </section>

                    {/* 3 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. User Conduct</h2>
                        <p>You agree to use InnerHug responsibly and lawfully. You may not:</p>
                        <ul className="list-disc pl-5 mt-3 space-y-2">
                            <li>Use the service for any illegal, harmful, abusive, or harassing purposes.</li>
                            <li>Post content that is defamatory, obscene, or violates any applicable law.</li>
                            <li>Post personally identifiable information about yourself or others in the Anonymous Community feature.</li>
                            <li>Attempt to reverse-engineer, exploit, or circumvent any security or encryption mechanism.</li>
                            <li>Impersonate any person or entity or misrepresent your affiliation with any person or entity.</li>
                        </ul>
                        <p className="mt-3">
                            You are solely responsible for all content and interactions that occur under your account.
                            We reserve the right to suspend or terminate accounts that violate these terms, with or
                            without prior notice.
                        </p>
                    </section>

                    {/* 4 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Anonymous Community Posts</h2>
                        <p className="mb-3">
                            InnerHug provides an Anonymous Posting feature allowing users to share thoughts and
                            experiences without revealing their identity. By using this feature, you agree to the
                            following:
                        </p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li>
                                Posts are displayed publicly to other InnerHug users in the Community feed.{' '}
                                <strong>By posting, you acknowledge that your content will be visible to other users of the platform.</strong>
                            </li>
                            <li>
                                All post content is encrypted at rest using AES-256-GCM encryption before being stored
                                in our database.
                            </li>
                            <li>
                                Although your identity is hidden from other users, InnerHug retains an internal encrypted
                                association between your account and your posts solely for moderation, crisis-detection,
                                and self-deletion purposes.
                            </li>
                            <li>
                                You are solely responsible for the content you post. Do not include any personally
                                identifiable information about yourself or others, illegal content, defamatory material,
                                or content that violates any applicable law.
                            </li>
                            <li>
                                You may delete your own posts at any time from within the Community feed.
                            </li>
                        </ul>

                        <div className="mt-5 p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                            <p className="font-bold text-red-400 mb-2">⚠ Platform Disclaimer — User-Generated Content</p>
                            <p>
                                InnerHug operates as a platform that facilitates user-generated anonymous content. In
                                accordance with applicable laws including the Information Technology Act, 2000 (India)
                                and its amendments, and consistent with safe-harbour provisions applied by major social
                                media platforms globally,{' '}
                                <strong>
                                    InnerHug is not responsible for the accuracy, legality, or appropriateness of content
                                    posted by users.
                                </strong>
                            </p>
                            <p className="mt-2">
                                InnerHug does not endorse, verify, or take editorial responsibility for user-generated
                                anonymous posts. Any content that violates our Community Guidelines may be removed, and
                                the account responsible may be suspended or terminated. We cooperate with law-enforcement
                                authorities when legally compelled to do so.
                            </p>
                            <p className="mt-2">
                                <strong>You, the user, assume full responsibility for everything you post on InnerHug.</strong>{' '}
                                InnerHug, its directors, employees, and partners shall not be held liable for any harm
                                caused by content posted by other users.
                            </p>
                        </div>
                    </section>

                    {/* 5 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. AI Moderation &amp; Crisis Detection</h2>
                        <p>
                            All Anonymous Community Posts are scanned by our AI moderation system (powered by Google
                            Gemini) at the time of submission to detect crisis content, self-harm indicators, or
                            extremely distressing content. If such content is detected, an automated AI support
                            response is posted. No human reviewer reads your post as part of this process.
                        </p>
                        <p className="mt-2">
                            This automated process does not store or expose your identity and is handled server-side at
                            the time of posting. InnerHug reserves the right to remove any post and suspend any
                            account that violates our Community Guidelines, these Terms, or applicable law.
                        </p>
                    </section>

                    {/* 6 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Chat Privacy &amp; Encryption</h2>
                        <p>
                            Your conversations with AI companions (Buddy, Sage, Mother) are end-to-end encrypted.{' '}
                            <strong>
                                Your actual chat messages are never accessible to InnerHug, its employees, or any
                                third party.
                            </strong>{' '}
                            We only collect metadata about your interactions — such as session timestamps and feature
                            usage — for the purpose of improving our services.
                        </p>
                        <p className="mt-2">
                            Because chat messages are end-to-end encrypted, we cannot access or provide copies of your
                            conversation history even upon request.
                        </p>
                    </section>

                    {/* 7 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">7. Subscriptions and Payments</h2>
                        <p>
                            Access to premium features of InnerHug may require a subscription. Subscriptions are
                            billed on a recurring basis as detailed at the time of purchase. Payments are processed
                            securely via Razorpay. You agree to provide accurate billing and contact information.
                            Please refer to our{' '}
                            <Link href="/refund-cancellation" className="text-purple-400 hover:underline">
                                Refund &amp; Cancellation Policy
                            </Link>{' '}
                            for details on cancellations and refunds.
                        </p>
                    </section>

                    {/* 8 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">8. Third-Party Services</h2>
                        <p>
                            InnerHug integrates with third-party services including Razorpay (payments), Google
                            (OAuth / AI), and Cloudinary (media storage). These providers have access to your
                            information only to perform tasks on our behalf and are obligated not to disclose or
                            misuse it. Third-party services never have access to your encrypted chat content or
                            your identity behind anonymous posts.
                        </p>
                    </section>

                    {/* 9 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">9. Intellectual Property</h2>
                        <p>
                            All content, features, and functionality of InnerHug — including text, graphics, logos,
                            and software — are the exclusive property of InnerHug and its licensors and are protected
                            by international copyright, trademark, and other intellectual property laws. You may not
                            reproduce, distribute, or create derivative works without our express written permission.
                        </p>
                    </section>

                    {/* 10 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">10. Limitation of Liability</h2>
                        <p>
                            In no event shall InnerHug, its directors, employees, partners, agents, or suppliers be
                            liable for any indirect, incidental, special, consequential, or punitive damages —
                            including without limitation loss of profits, data, use, goodwill, or other intangible
                            losses — resulting from your access to, use of, or inability to access or use the service,
                            or from content posted by other users on the platform.
                        </p>
                    </section>

                    {/* 11 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">11. Governing Law</h2>
                        <p>
                            These Terms and Conditions are governed by and construed in accordance with the laws of
                            India. Any disputes arising under these terms shall be subject to the exclusive
                            jurisdiction of the courts located in India.
                        </p>
                    </section>

                    {/* 12 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">12. Changes to Terms</h2>
                        <p>
                            We may revise these Terms and Conditions from time to time. The most current version will
                            always be available on this page with the updated date noted at the top. By continuing to
                            access or use InnerHug after revisions become effective, you agree to be bound by the
                            revised terms.
                        </p>
                    </section>

                    {/* 13 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">13. Contact Us</h2>
                        <p>
                            If you have any questions about these Terms and Conditions, please contact us at{' '}
                            <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                support@innerhug.in
                            </a>.
                        </p>
                    </section>

                </div>

                <div className="mt-16 pt-8 border-t border-white/[0.06] flex flex-wrap gap-4 text-xs text-white/30">
                    <Link href="/privacy-policy" className="hover:text-purple-400 transition-colors">Privacy Policy</Link>
                    <Link href="/cookies" className="hover:text-purple-400 transition-colors">Cookie Policy</Link>
                    <Link href="/refund-cancellation" className="hover:text-purple-400 transition-colors">Refund Policy</Link>
                    <Link href="/contact-us" className="hover:text-purple-400 transition-colors">Contact Us</Link>
                </div>
            </div>
        </div>
    );
}