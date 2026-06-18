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
                    <strong className="text-white/50">Last Updated:</strong> 18 June 2026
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

                    {/* 2 */}{/* 2 */}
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
                            <p className="mt-2">
                                AI companions may occasionally provide inaccurate, incomplete, or outdated information.
                                You are solely responsible for any decisions or actions taken based on AI responses.
                                InnerHug shall not be held liable for any harm, loss, or damage arising from your
                                reliance on AI-generated content.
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

                        {/* ✅ Grievance Officer — IT Rules 2021 Compliance */}
                        <div className="mt-5 p-4 rounded-2xl border border-purple-500/20 bg-purple-500/5">
                            <p className="font-bold text-purple-400 mb-2">📋 Grievance Officer</p>
                            <p>
                                In accordance with the Information Technology (Intermediary Guidelines and Digital
                                Media Ethics Code) Rules, 2021, users may report objectionable content or raise
                                grievances by contacting our designated Grievance Officer:
                            </p>
                            <ul className="mt-3 space-y-1">
                                <li><strong className="text-white/70">Name:</strong> Satyam Srivastav</li>
                                <li><strong className="text-white/70">Email:</strong>{' '}
                                    <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                        support@innerhug.in
                                    </a>
                                </li>
                                <li><strong className="text-white/70">Response Time:</strong> Within 24 hours of receipt</li>
                            </ul>
                            <p className="mt-3 text-white/50 text-xs">
                                All grievances will be acknowledged within 24 hours and resolved within 15 days
                                as required under applicable law.
                            </p>
                        </div>
                    </section>

                    {/* 5 */}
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

                        {/* No Guarantee Clause */}
                        <div className="mt-4 p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                            <p className="font-bold text-red-400 mb-2">⚠ No Guarantee of Detection</p>
                            <p>
                                Our AI moderation system is designed to assist in identifying distressing content,
                                but <strong>does not guarantee detection of every crisis situation.</strong> AI
                                systems are inherently limited and may fail to detect, misinterpret, or incorrectly
                                classify content in certain cases.
                            </p>
                            <p className="mt-2">
                                <strong>InnerHug is not a crisis intervention service.</strong> If you or someone
                                you know is in immediate danger, please contact emergency services or a qualified
                                mental health professional immediately. InnerHug, its directors, employees, and
                                partners shall not be held liable for any harm, injury, or loss arising from the
                                failure of automated systems to detect crisis content.
                            </p>
                            <p className="mt-3 text-white/50 text-xs">
                                🇮🇳 iCall (India): 9152987821 &nbsp;|&nbsp; Vandrevala Foundation: 1860-2662-345 (24/7)
                            </p>
                        </div>
                    </section>

                    {/* 7 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Subscriptions and Payments</h2>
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
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">7. Third-Party Services</h2>
                        <p>
                            InnerHug integrates with the following third-party services. Each provider has access
                            to your information only to perform tasks on our behalf and is obligated not to disclose
                            or misuse it.
                        </p>
                        <ul className="list-disc pl-5 mt-3 space-y-2">
                            <li><strong>Razorpay</strong> — Payment processing. Governed by <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Razorpay Privacy Policy</a>.</li>
                            <li><strong>Google (OAuth &amp; Gemini AI)</strong> — Authentication and AI responses. Governed by <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Google Privacy Policy</a>.</li>
                            <li><strong>Google Analytics 4 (GA4)</strong> — Website usage analytics on all pages. See Section 13A below.</li>
                            <li><strong>Google AdSense</strong> — Display advertising on /blog pages only. See Section 13A below.</li>
                            <li><strong>Cloudinary</strong> — Media storage for user-uploaded profile images.</li>
                            <li><strong>Supabase</strong> — Authentication and session management.</li>
                        </ul>
                        <p className="mt-3">
                            Third-party services never have access to your encrypted chat content or
                            your identity behind anonymous posts.
                        </p>
                    </section>

                    {/* 9 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">8. Intellectual Property</h2>
                        <p>
                            All content, features, and functionality of InnerHug — including text, graphics, logos,
                            and software — are the exclusive property of InnerHug and its licensors and are protected
                            by international copyright, trademark, and other intellectual property laws. You may not
                            reproduce, distribute, or create derivative works without our express written permission.
                        </p>
                    </section>

                    {/* 10 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">9. Limitation of Liability</h2>
                        <p>
                            In no event shall InnerHug, its directors, employees, partners, agents, or suppliers be
                            liable for any indirect, incidental, special, consequential, or punitive damages —
                            including without limitation loss of profits, data, use, goodwill, or other intangible
                            losses — resulting from your access to, use of, or inability to access or use the service,
                            or from content posted by other users on the platform.
                        </p>
                    </section>

                    {/* 14 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">10. Service Providers</h2>
                        <p>
                            To deliver your AI companion experience, we work with trusted service providers,
                            including <strong>Google Gemini API</strong>. These providers process your data
                            solely to power our services and are contractually bound not to use it for any
                            other purpose.
                        </p>
                        <p className="mt-2">
                            We do not sell your conversation data to any third party. Our service providers
                            act only on our behalf and under strict confidentiality obligations. For more
                            information on how Google processes data, please refer to{' '}
                            <a
                                href="https://policies.google.com/privacy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-purple-400 hover:underline"
                            >
                                Google's Privacy Policy
                            </a>.
                        </p>
                    </section>

                    {/* 5 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">11. Data Deletion Policy</h2>
                        <p>
                            You have the right to request permanent deletion of your InnerHug account and all
                            associated data at any time. To initiate an account deletion request, please contact
                            us at{' '}
                            <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                support@innerhug.in
                            </a>.
                        </p>
                        <p className="mt-2">
                            Upon receiving a verified deletion request, the following data will be permanently
                            deleted from our servers within <strong className="text-white">14 days</strong>:
                        </p>
                        <ul className="list-disc pl-5 mt-3 space-y-2">
                            <li>All chat messages and conversation history (stored in AES-256-GCM encrypted form)</li>
                            <li>All anonymous community posts and associated encrypted account links</li>
                            <li>Session metadata and feature usage data</li>
                            <li>Your account profile and authentication information</li>
                        </ul>

                        <div className="mt-5 p-4 rounded-2xl border border-yellow-500/20 bg-yellow-500/5">
                            <p className="font-bold text-yellow-400 mb-2">⚠ Please Note</p>
                            <p>
                                Certain data may be retained beyond 14 days only where required by applicable law
                                — for example, payment transaction records retained by Razorpay as required under
                                Indian financial regulations. This retained data is strictly limited to legal
                                obligations and is not used for any other purpose.
                            </p>
                            <p className="mt-2">
                                Once deletion is complete, your data cannot be recovered. This action is
                                <strong> permanent and irreversible.</strong>
                            </p>
                        </div>
                    </section>

                    {/* 3 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">12. Eligibility &amp; Age Requirement</h2>
                        <p>
                            InnerHug is intended for users who are <strong className="text-white">18 years of age
                                or older.</strong> By creating an account, you confirm that you are at least 18 years old.
                        </p>
                        <p className="mt-2">
                            During registration, you are required to provide your age accurately. Users who provide
                            false or misleading age information to gain access to InnerHug do so entirely at their
                            own risk. <strong>InnerHug bears no legal responsibility for access obtained through
                                false or fraudulent age information.</strong>
                        </p>
                        <div className="mt-4 p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                            <p className="font-bold text-red-400 mb-2">⚠ Minor Access Prohibited</p>
                            <p>
                                In accordance with India's Digital Personal Data Protection Act, 2023 (DPDP Act),
                                InnerHug does not knowingly collect or process personal data of individuals under
                                the age of 18. If we become aware that a user is under 18, their account will be
                                immediately terminated and all associated data permanently deleted within 14 days.
                            </p>
                            <p className="mt-2">
                                If you are a parent or guardian and believe your child has accessed InnerHug,
                                please contact us immediately at{' '}
                                <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                    support@innerhug.in
                                </a>{' '}
                                and we will take prompt action.
                            </p>
                        </div>
                    </section>

                    {/* Blog/Content Section */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">13. Blog &amp; Educational Content</h2>
                        <p>
                            InnerHug publishes blog articles and educational content related to emotional support,
                            emotional health, and self-care. All content is written by our team for
                            <strong className="text-white"> informational and educational purposes only.</strong>
                        </p>
                        <div className="mt-4 p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                            <p className="font-bold text-red-400 mb-2">⚠ Not Professional Advice</p>
                            <p>
                                Blog content published on InnerHug does <strong>not</strong> constitute medical,
                                psychological, or therapeutic advice. Articles are not written by licensed mental
                                health professionals unless explicitly stated. Do not make any health-related
                                decisions solely based on content published on our blog.
                            </p>
                            <p className="mt-2">
                                If you are experiencing a mental health crisis or require professional support,
                                please consult a qualified mental health professional or contact emergency services
                                immediately.
                            </p>
                        </div>
                        <p className="mt-3 text-white/50 text-xs">
                            All blog content is the intellectual property of InnerHug and may not be reproduced
                            or distributed without prior written permission.
                        </p>
                    </section>

                    {/* 13A — Advertising & Tracking */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">13A. Advertising, Analytics &amp; Tracking Technologies</h2>
                        <p className="mb-4">
                            By using any part of innerhug.in, you acknowledge that InnerHug uses the following
                            third-party technologies to analyse website traffic, measure conversions, and serve
                            advertisements. Our full disclosure of these technologies is also available in our{' '}
                            <a href="/privacy-policy#advertising" className="text-purple-400 hover:underline">Privacy Policy — Section 7</a>.
                        </p>

                        {/* GA4 */}
                        <div className="mt-5 p-5 rounded-2xl border border-blue-500/20 bg-blue-500/5">
                            <p className="font-bold text-blue-300 mb-2">📊 Google Analytics 4 (GA4) — All Pages</p>
                            <p>
                                Google Analytics 4 is active on all pages of innerhug.in. It collects anonymised
                                data about your visit including pages viewed, session duration, browser type, and
                                approximate location. No personally identifiable information from InnerHug&apos;s
                                systems is shared with Google Analytics. IP addresses are anonymised before storage.
                                By using InnerHug, you consent to this anonymised analytics collection.
                            </p>
                            <p className="mt-2 text-white/50 text-xs">
                                Measurement ID: G-W2CGYTHS44 &nbsp;|&nbsp;
                                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Google Privacy Policy</a> &nbsp;|&nbsp;
                                Opt-out: <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">GA Opt-out Add-on</a>
                            </p>
                        </div>

                        {/* AdSense */}
                        <div className="mt-5 p-5 rounded-2xl border border-yellow-500/20 bg-yellow-500/5">
                            <p className="font-bold text-yellow-300 mb-2">💰 Google AdSense — Blog Pages Only (/blog/*)</p>
                            <p className="mb-3">
                                InnerHug displays third-party advertisements provided by Google AdSense
                                (Google LLC, USA) <strong className="text-white">exclusively on blog pages</strong>{' '}
                                (URLs matching innerhug.in/blog and innerhug.in/blog/*).
                                Advertisements are <strong className="text-white">strictly not displayed</strong> on
                                any other area of innerhug.in, including the chat, dashboard, login, community,
                                pricing, or any user account area.
                            </p>
                            <ul className="list-disc pl-5 space-y-1 text-xs">
                                <li>Publisher ID: <code className="text-yellow-300 bg-yellow-400/10 px-1 rounded">ca-pub-6160667261336701</code></li>

                                <li>Cookies set by Google: <code className="text-yellow-300 bg-yellow-400/10 px-1 rounded">__gads</code>, <code className="text-yellow-300 bg-yellow-400/10 px-1 rounded">__gpi</code></li>
                            </ul>
                            <p className="mt-3">
                                Google uses cookies to serve personalised ads based on your browsing history
                                across the web. InnerHug does not control which specific ads are shown — this is
                                determined solely by Google&apos;s ad-matching algorithms.
                            </p>
                            <p className="mt-2">
                                Revenue earned from these advertisements is used exclusively to fund platform
                                operations and keep InnerHug available to users.
                            </p>
                            <p className="mt-2 text-white/50 text-xs">
                                <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:underline">Google Advertising Policy</a> &nbsp;|&nbsp;
                                Opt-out: <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:underline">Google Ad Settings</a>
                            </p>
                        </div>


                        {/* User Consent & Rights */}
                        <div className="mt-5 p-5 rounded-2xl border border-green-500/20 bg-green-500/5">
                            <p className="font-bold text-green-300 mb-2">✅ User Consent &amp; Rights Regarding Advertising</p>
                            <p className="mb-3">
                                By continuing to use innerhug.in, you acknowledge and agree to the use of the
                                above tracking technologies. You have the right to:
                            </p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Opt out of personalised advertising from Google at <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">adssettings.google.com</a>.</li>
                                <li>Install the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">Google Analytics Opt-out Add-on</a> to prevent analytics data collection.</li>
                                <li>Disable cookies in your browser. Note that this may affect essential platform features.</li>
                                <li>If you are in the EU, exercise your rights under GDPR by contacting us at <a href="mailto:support@innerhug.in" className="text-green-400 hover:underline">support@innerhug.in</a>.</li>
                                <li>If you are in California (USA), exercise your rights under CCPA by contacting us at <a href="mailto:support@innerhug.in" className="text-green-400 hover:underline">support@innerhug.in</a>.</li>
                            </ul>
                        </div>
                    </section>



                    {/* 13 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">14. Governing Law</h2>
                        <p>
                            These Terms and Conditions are governed by and construed in accordance with the laws of
                            India. Any disputes arising under these terms shall be subject to the exclusive
                            jurisdiction of the courts located in <strong className="text-white">New Delhi, India.</strong>
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">15. Refund, Cancellation & Cookie Policy</h2>
                        <p>
                            By using InnerHug, you also agree to our{" "}
                            <a href="/refund-cancellation" className="text-purple-400 hover:text-purple-300 underline">
                                Refund &amp; Cancellation Policy
                            </a>{" "}
                            and our{" "}
                            <a href="/cookies" className="text-purple-400 hover:text-purple-300 underline">
                                Cookie Policy
                            </a>
                            . These policies are maintained separately but are equally binding and form an integral part of these Terms and Conditions.
                        </p>
                    </section>





                    {/* 12 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">16. Changes to Terms</h2>
                        <p>
                            We may revise these Terms and Conditions from time to time. The most current version will
                            always be available on this page with the updated date noted at the top. By continuing to
                            access or use InnerHug after revisions become effective, you agree to be bound by the
                            revised terms.
                        </p>
                    </section>

                    {/* International Terms Box */}
                    <div className="mt-10 relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">

                        {/* Top accent bar */}
                        <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

                        {/* Header */}
                        <div className="px-8 pt-8 pb-6 border-b border-white/[0.06]">
                            <div className="flex items-center gap-3 mb-1">
                                <span className="text-xl"></span>
                                <h2 className="text-xl font-semibold text-white tracking-tight">Additional Terms</h2>
                            </div>
                            <p className="text-white/40 text-xs pl-8">Applicable to users accessing InnerHug from outside India.</p>
                            <p className="text-white/40 text-xs pl-8 mt-2">
                                These Additional Terms complement and are to be read in conjunction with Sections 1 to 16 of the InnerHug Terms and Conditions. In case of any conflict between the general terms and these international terms, the international terms shall prevail for users accessing the service from outside India.
                            </p>
                        </div>

                        {/* Sections */}
                        <div className="px-8 py-6 space-y-8">

                            {/* Currency & Payments */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-4 rounded-full bg-purple-500" />
                                    <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Currency &amp; International Payments</h3>
                                </div>
                                <ul className="space-y-2 pl-4">
                                    <li className="flex gap-2 text-gray-400"><span className="text-purple-400 mt-0.5 shrink-0">—</span><span><strong className="text-white/80">Base Currency:</strong> InnerHug primarily operates in Indian Rupees (INR). For users outside India, payments are accepted in US Dollars (USD).</span></li>
                                    <li className="flex gap-2 text-gray-400"><span className="text-purple-400 mt-0.5 shrink-0">—</span><span><strong className="text-white/80">Exchange Rates:</strong> The applicable exchange rate is determined by your bank or our payment gateway (Razorpay). InnerHug shall not be responsible for any currency conversion fees, bank charges, or fluctuations in exchange rates.</span></li>
                                    <li className="flex gap-2 text-gray-400"><span className="text-purple-400 mt-0.5 shrink-0">—</span><span><strong className="text-white/80">Price Variation:</strong> Pricing may vary based on your location. InnerHug reserves the right to apply region-based pricing at its sole discretion.</span></li>
                                </ul>
                            </div>

                            <div className="h-px bg-white/[0.04]" />

                            {/* International Use & Compliance */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-4 rounded-full bg-purple-500" />
                                    <h3 className="text-sm font-semibold text-white uppercase tracking-widest">International Use &amp; Compliance</h3>
                                </div>
                                <ul className="space-y-2 pl-4">
                                    <li className="flex gap-2 text-gray-400"><span className="text-purple-400 mt-0.5 shrink-0">—</span><span><strong className="text-white/80">India-Based Operations:</strong> InnerHug is operated and managed from India. If you access our platform from outside India, you do so at your own initiative and are solely responsible for compliance with your local laws and regulations.</span></li>
                                    <li className="flex gap-2 text-gray-400"><span className="text-purple-400 mt-0.5 shrink-0">—</span><span><strong className="text-white/80">Sanctioned Countries:</strong> InnerHug is not available in countries or regions where its use is prohibited under Indian law or applicable international sanctions. Users from such jurisdictions are not permitted to access or use our services.</span></li>
                                    <li className="flex gap-2 text-gray-400"><span className="text-purple-400 mt-0.5 shrink-0">—</span><span><strong className="text-white/80">No Warranty of Compliance:</strong> InnerHug makes no representation that its services are appropriate or legally available in all jurisdictions. Access from territories where our services are illegal is strictly prohibited.</span></li>
                                </ul>
                            </div>

                            <div className="h-px bg-white/[0.04]" />

                            {/* Cross-Border Data Transfer */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-4 rounded-full bg-purple-500" />
                                    <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Cross-Border Data Transfer</h3>
                                </div>
                                <p className="text-gray-400 pl-4">
                                    By using InnerHug, international users acknowledge and agree that their data may be transferred to, stored on, and processed on servers located in India. Data protection laws in India may differ from those in your country of residence, including the General Data Protection Regulation (GDPR) or the California Consumer Privacy Act (CCPA). Your continued use of InnerHug constitutes your explicit consent to such cross-border data transfer and processing.
                                </p>
                            </div>

                            <div className="h-px bg-white/[0.04]" />

                            {/* Age Requirements */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-4 rounded-full bg-purple-500" />
                                    <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Age Requirements &amp; Minor Safety</h3>
                                </div>
                                <p className="text-gray-400 pl-4">
                                    InnerHug does not knowingly collect personal data from individuals under the age of 18. For users in the United States, we additionally comply with the Children's Online Privacy Protection Act (COPPA) and do not intentionally collect data from children under the age of 13. Parents or guardians who believe their child has submitted data to InnerHug may contact us at{' '}
                                    <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">support@innerhug.in</a>.
                                </p>
                            </div>

                            <div className="h-px bg-white/[0.04]" />

                            {/* Governing Law */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-4 rounded-full bg-purple-500" />
                                    <h3 className="text-sm font-semibold text-white uppercase tracking-widest">Governing Law &amp; Jurisdiction</h3>
                                </div>
                                <p className="text-gray-400 pl-4">
                                    Regardless of your country of residence or the currency in which you make payment, you agree that any dispute arising out of or relating to these Terms or your use of InnerHug shall be subject to the exclusive jurisdiction of the courts located in <strong className="text-white">New Delhi, India</strong>. These Terms are governed exclusively by the laws of India. By using InnerHug, you irrevocably submit to the personal jurisdiction of such courts and waive any objection to the laying of venue in New Delhi, India.
                                </p>
                            </div>

                        </div>

                        {/* Bottom accent bar */}
                        <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
                    </div>


                    {/* 13 */}
                    <section>
                        <h2 className="text-2xl font-semibold text-white mt-8 mb-4">16. Contact Us</h2>
                        <p>
                            If you have any questions about these Terms and Conditions, please contact us at{' '}
                            <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                support@innerhug.in
                            </a>.
                        </p>
                    </section>



                </div>





            </div>

            <div className="mt-16 pt-8 border-t border-white/[0.06] flex flex-wrap gap-4 text-xs text-white/30">
                <Link href="/privacy-policy" className="hover:text-purple-400 transition-colors">Privacy Policy</Link>
                <Link href="/cookies" className="hover:text-purple-400 transition-colors">Cookie Policy</Link>
                <Link href="/refund-cancellation" className="hover:text-purple-400 transition-colors">Refund Policy</Link>
                <Link href="/contact-us" className="hover:text-purple-400 transition-colors">Contact Us</Link>
            </div>
        </div>

    );
}