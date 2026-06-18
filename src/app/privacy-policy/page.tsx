'use client';

import GlobalHeader from '@/components/GlobalHeader';
import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#0a0710] text-gray-300">
      <GlobalHeader />
      <div className="max-w-4xl mx-auto py-20 px-4 sm:px-6 lg:px-8">

        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-2 font-playfair">
          Privacy Policy
        </h1>
        <p className="text-white/30 text-sm mb-10"><strong className="text-white/50">Last Updated:</strong> 18 June 2026</p>

        <div className="space-y-10 text-sm leading-relaxed">

          {/* 1 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. Information We Collect</h2>
            <p>When you use InnerHug, we may collect the following types of information:</p>
            <ul className="list-disc pl-5 mt-3 space-y-2">
              <li><strong>Personal Information:</strong> Name, email address, age, gender, country, user image (if uploaded) and payment information when you subscribe to our services.</li>
              <li><strong>Usage Data:</strong> Metadata about your interactions with our AI companions (Buddy, Sage, Mother) — such as session timestamps, feature usage, session duration, and interaction frequency — for the purpose of improving our services and personalising your experience. <strong>Your actual chat messages are encrypted at rest and are never accessible to InnerHug, its employees, or any third party.</strong> Usage data is retained only for as long as necessary to fulfil these purposes and is never sold to third parties.</li>
              <li><strong>Device Information:</strong> Browser type, operating system, and IP address for security and analytics purposes.</li>
              <li><strong>Anonymous Community Posts:</strong> When you use our Anonymous Posting feature, content you submit is stored in our database in <strong>AES-256-GCM encrypted form</strong>. No personally identifiable information (name, email, user ID) is ever associated with a post in any API response or visible to other users. Internally, an anonymised author reference is maintained solely for purposes of allowing you to delete your own posts and for AI-based crisis detection.</li>
            </ul>
          </section>

          {/* 2 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>To provide and maintain the InnerHug platform.</li>
              <li>To personalize your experience with our AI companions based on your preferences and settings (not your chat content).</li>
              <li>To process payments and manage your subscriptions.</li>
              <li>To communicate with you regarding updates, support, and promotional offers.</li>
              <li>To monitor anonymized usage patterns and improve safety and effectiveness of our AI models.</li>
              <li>To run automated AI-based crisis detection on Anonymous Community Posts for user safety. This process does not store or expose your identity and is handled server-side at the time of posting.</li>
            </ul>
          </section>

          {/* 3 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. Anonymous Community Posts — Data Handling &amp; Disclaimer</h2>
            <p className="mb-3">
              InnerHug provides an <strong>Anonymous Posting</strong> feature that allows users to share thoughts, feelings, or experiences without their identity being revealed. The following applies to all content posted through this feature:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>All post content is encrypted at rest using AES-256-GCM encryption before being stored in our database.</li>
              <li>Posts are displayed publicly to other InnerHug users in the Community feed. <strong>By posting, you acknowledge that your content will be visible to other users of the platform.</strong></li>
              <li>Although your identity is hidden from other users, InnerHug retains an internal, encrypted association between your account and your posts solely for moderation, crisis-detection, and self-deletion purposes.</li>
              <li>You are solely responsible for the content you post. Do not post any personally identifiable information about yourself or others, illegal content, defamatory material, or content that violates any applicable law.</li>
            </ul>

            <div className="mt-5 p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
              <p className="font-bold text-red-400 mb-2">⚠ Platform Disclaimer — User-Generated Content</p>
              <p>
                InnerHug operates as a platform that facilitates user-generated anonymous content. In accordance with applicable laws including the Information Technology Act, 2000 (India) and its amendments, and consistent with safe-harbour provisions applied by major social media platforms globally, <strong>InnerHug is not responsible for the accuracy, legality, or appropriateness of content posted by users.</strong>
              </p>
              <p className="mt-2">
                InnerHug does not endorse, verify, or take editorial responsibility for user-generated anonymous posts. Any content that violates our Community Guidelines may be removed, and the account responsible may be suspended or terminated. We cooperate with law-enforcement authorities when legally compelled to do so.
              </p>
              <p className="mt-2">
                <strong>You, the user, assume full responsibility for everything you post on InnerHug.</strong> InnerHug, its directors, employees, and partners shall not be held liable for any harm caused by content posted by other users.
              </p>
            </div>
          </section>

          {/* 4 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Data Encryption Standards (At-Rest &amp; In-Transit)</h2>
            <p>We prioritize your privacy by using industry-standard <strong>Server-Side Encryption (AES-256-GCM)</strong> to protect your conversations and community post data.</p>
            <ul className="list-disc pl-5 mt-3 space-y-2">
              <li><strong>In-Transit:</strong> All data sent between your device and our servers is encrypted using SSL/TLS protocols.</li>
              <li><strong>At-Rest:</strong> Your chat history and anonymous post content are stored in encrypted format within our secure database.</li>
              <li>We do not sell your personal data to third parties.</li>
            </ul>
          </section>

          {/* 5 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Content Moderation &amp; AI Safety</h2>
            <p>
              All Anonymous Community Posts are scanned by our AI moderation system (powered by Google Gemini) at the time of submission to detect crisis content, self-harm indicators, or extremely distressing content. If such content is detected, an automated AI support response is posted. No human reviewer reads your post as part of this process.
            </p>
            <p className="mt-2">
              InnerHug reserves the right to remove any post and suspend any account that violates our Community Guidelines, Terms and Conditions, or applicable law — with or without prior notice.
            </p>
          </section>

          {/* 6 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Third-Party Services</h2>
            <p>
              We use third-party services such as Razorpay (payments), Google (OAuth / AI / Analytics / AdSense), Cloudinary (media storage), and Supabase (authentication). These providers have access to your information only to perform tasks on our behalf and are obligated not to disclose or misuse it. Full details of advertising and tracking technologies are in <strong>Section 7</strong> below. Third-party services never have access to your encrypted chat content or your identity behind anonymous posts.
            </p>
          </section>

          {/* 7 — Advertising & Tracking */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">7. Advertising, Analytics &amp; Tracking Technologies</h2>
            <p className="mb-4">
              InnerHug uses third-party advertising and analytics technologies to improve our services, measure traffic,
              and display relevant advertisements. This section explains every technology we use, what data it collects,
              and how you can opt out.
            </p>

            {/* Google Analytics GA4 */}
            <div className="mt-6 p-5 rounded-2xl border border-blue-500/20 bg-blue-500/5">
              <p className="font-bold text-blue-300 mb-2">📊 Google Analytics 4 (GA4)</p>
              <p className="mb-3">
                We use <strong className="text-white">Google Analytics 4</strong> (provided by Google LLC, USA) on all pages of innerhug.in
                to collect anonymised usage data. This helps us understand how visitors interact with our platform.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Data collected:</strong> Pages visited, session duration, browser type, operating system, approximate geographic location (country/city level), referral source, and device type.</li>
                <li><strong>What it does NOT collect:</strong> Your name, email address, or any personally identifiable information from InnerHug&apos;s own systems.</li>
                <li><strong>Data transfer:</strong> Analytics data is sent to Google&apos;s servers, which may be located outside India, including in the United States. Google processes this data under its own Privacy Policy.</li>
                <li><strong>IP Anonymisation:</strong> We have enabled IP anonymisation in GA4 so your full IP address is never stored by Google Analytics.</li>
                <li><strong>Retention:</strong> Analytics data is retained for 14 months by default within Google Analytics.</li>
                <li><strong>Legal basis:</strong> Legitimate interest in understanding how users interact with our platform to improve it.</li>
              </ul>
              <p className="mt-3 text-white/50 text-xs">
                Google Analytics Privacy Policy:{' '}
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">policies.google.com/privacy</a>
              </p>
            </div>

            {/* Google AdSense */}
            <div className="mt-5 p-5 rounded-2xl border border-yellow-500/20 bg-yellow-500/5">
              <p className="font-bold text-yellow-300 mb-2">💰 Google AdSense</p>
              <p className="mb-3">
                InnerHug displays advertisements provided by <strong className="text-white">Google AdSense</strong> (Google LLC, USA)
                exclusively on our <strong className="text-white">/blog</strong> pages (e.g., innerhug.in/blog and
                innerhug.in/blog/article-title). Ads are <strong className="text-white">not shown</strong> on any other
                part of the platform including the chat interface, dashboard, pricing, or login pages.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>How it works:</strong> Google AdSense uses cookies and similar tracking technologies to serve ads that are relevant to you based on your browsing activity across the web.</li>
                <li><strong>Data collected by Google:</strong> Browsing behaviour, interests, demographic information, and ad interaction data. This data is collected by Google, not by InnerHug directly.</li>
                <li><strong>Personalised ads:</strong> Google may use your browsing history to display personalised advertisements. You can opt out of personalised ads at any time (see Opt-Out section below).</li>
                <li><strong>Publisher ID:</strong> ca-pub-6160667261336701</li>
                <li><strong>Cookies set:</strong> Google AdSense sets cookies such as <code className="text-yellow-300 bg-yellow-400/10 px-1 rounded">__gads</code>, <code className="text-yellow-300 bg-yellow-400/10 px-1 rounded">__gpi</code>, and others for ad targeting and frequency capping.</li>
                <li><strong>Revenue:</strong> InnerHug earns revenue when you view or interact with ads displayed on our blog pages. This revenue helps us keep the platform free and running.</li>
              </ul>
              <p className="mt-3 text-white/50 text-xs">
                Google AdSense &amp; Advertising Privacy Policy:{' '}
                <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:underline">policies.google.com/technologies/ads</a>
              </p>
            </div>


            {/* Cookies Table */}
            <div className="mt-5 p-5 rounded-2xl border border-purple-500/20 bg-purple-500/5">
              <p className="font-bold text-purple-300 mb-3">🍪 Cookies &amp; Similar Tracking Technologies</p>
              <p className="mb-3">
                InnerHug and its third-party partners use cookies, web beacons, pixels, and similar technologies
                to operate our platform, measure performance, and serve advertisements.
              </p>
              <div className="overflow-x-auto mt-3">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-2 pr-4 text-white/70 font-semibold">Cookie / Technology</th>
                      <th className="text-left py-2 pr-4 text-white/70 font-semibold">Set By</th>
                      <th className="text-left py-2 pr-4 text-white/70 font-semibold">Purpose</th>
                      <th className="text-left py-2 text-white/70 font-semibold">Type</th>
                    </tr>
                  </thead>
                  <tbody className="text-white/50">
                    <tr className="border-b border-white/[0.05]"><td className="py-2 pr-4 font-mono text-purple-300">_ga, _ga_*</td><td className="pr-4">Google Analytics</td><td className="pr-4">Session tracking &amp; analytics</td><td>Analytics</td></tr>
                    <tr className="border-b border-white/[0.05]"><td className="py-2 pr-4 font-mono text-yellow-300">__gads, __gpi</td><td className="pr-4">Google AdSense</td><td className="pr-4">Ad targeting &amp; frequency capping</td><td>Advertising</td></tr>
                    <tr className="border-b border-white/[0.05]"><td className="py-2 pr-4 font-mono text-green-300">sb-* (Supabase)</td><td className="pr-4">InnerHug</td><td className="pr-4">Authentication &amp; session</td><td>Essential</td></tr>
                    <tr><td className="py-2 pr-4 font-mono text-white/40">localStorage</td><td className="pr-4">InnerHug</td><td className="pr-4">User preferences &amp; settings</td><td>Essential</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Opt-Out */}
            <div className="mt-5 p-5 rounded-2xl border border-green-500/20 bg-green-500/5">
              <p className="font-bold text-green-300 mb-3">✅ Your Opt-Out Rights</p>
              <p className="mb-3">You have the right to opt out of personalised advertising and analytics tracking at any time:</p>
              <ul className="list-disc pl-5 space-y-3">
                <li>
                  <strong className="text-white">Google Analytics Opt-Out:</strong> Install the{' '}
                  <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">Google Analytics Opt-out Browser Add-on</a>.
                </li>
                <li>
                  <strong className="text-white">Google Personalised Ads Opt-Out:</strong> Visit{' '}
                  <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">Google Ad Settings</a>{' '}
                  or{' '}
                  <a href="https://optout.networkadvertising.org/" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">NAI Opt-Out</a>.
                </li>
                <li>
                  <strong className="text-white">Browser-Level:</strong> You can disable cookies in your browser settings. Note that disabling essential cookies may affect InnerHug&apos;s functionality.
                </li>
                <li>
                  <strong className="text-white">GDPR / CCPA (International users):</strong> If you are located in the European Union or California, you have additional rights under GDPR and CCPA respectively, including the right to request erasure of data held about you by third-party processors.
                </li>
              </ul>
            </div>
          </section>

          {/* 8 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">8. Your Rights</h2>
            <p>
              Depending on your location, you may have the right to access, update, or delete the information we hold about you. You can delete your own anonymous posts at any time from within the Community feed. To request full account deletion, contact us. Because chat messages are encrypted at rest, we cannot access or provide copies of your conversation history.
            </p>
            <p className="mt-3">
              In accordance with the Digital Personal Data Protection Act (DPDP), 2023, users in India have the right to nominate an individual to manage their data in case of death or incapacity, and the right to withdraw consent at any time. You also have the right to seek grievance redressal through our Grievance Officer.
            </p>
          </section>

          {/* 9 */}
          <section>
            <h2 className="text-2xl font-semibold text-white mt-8 mb-4">9. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at{' '}
              <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">support@innerhug.in</a>.
            </p>
          </section>

        </div>

        <div className="mt-16 pt-8 border-t border-white/[0.06] flex flex-wrap gap-4 text-xs text-white/30">
          <Link href="/terms-conditions" className="hover:text-purple-400 transition-colors">Terms &amp; Conditions</Link>
          <Link href="/cookies" className="hover:text-purple-400 transition-colors">Cookie Policy</Link>
          <Link href="/refund-cancellation" className="hover:text-purple-400 transition-colors">Refund Policy</Link>
          <Link href="/contact-us" className="hover:text-purple-400 transition-colors">Contact Us</Link>
        </div>
      </div>
    </div>
  );
}