import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Refund & Cancellation Policy | InnerHug',
    description:
        'InnerHug offers a 7-day no-questions-asked refund policy on direct purchases and a 7-day free trial. Learn about cancellations, refund eligibility, and processing timelines.',
    alternates: { canonical: '/refund-cancellation' },
};

export default function RefundCancellationPolicy() {
    return (
        <div className="max-w-4xl mx-auto py-24 px-4 sm:px-6 lg:px-8 text-gray-300">
            {/* Header */}
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-4 font-playfair">
                Refund and Cancellation Policy
            </h1>
            <p className="text-sm text-gray-500 mb-2">
                <strong className="text-gray-400">Effective Date:</strong> April 13, 2025
            </p>
            <p className="text-sm text-gray-500 mb-10">
                <strong className="text-gray-400">Last Updated:</strong>{' '}
                {new Date().toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                })}
            </p>

            {/* Intro */}
            <p className="text-sm leading-relaxed text-gray-400 mb-10">
                This Refund and Cancellation Policy (&quot;Policy&quot;) governs all subscription plans and
                trial offers provided by InnerHug (&quot;Company,&quot; &quot;we,&quot; &quot;us,&quot; or
                &quot;our&quot;) through our platform and mobile application (&quot;Service&quot;). By
                subscribing to or using the Service, you (&quot;User,&quot; &quot;you,&quot; or
                &quot;your&quot;) agree to be bound by this Policy. Please read it carefully before
                initiating any subscription or trial.
            </p>

            <div className="space-y-10 text-sm leading-relaxed">

                {/* Section 1 — Cancellations */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        1. Cancellation of Subscription
                    </h2>
                    <p className="text-gray-400 mb-3">
                        You may cancel your InnerHug premium subscription at any time by contacting our support
                        team or using the cancellation option within your account. The following terms apply to
                        subscription cancellations:
                    </p>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">1.1</span>
                            <span>
                                <strong className="text-white">Monthly Subscriptions.</strong> A cancellation
                                request for a monthly subscription will take effect at the end of the then-current
                                billing cycle. You will continue to have access to premium features until the
                                billing cycle concludes, after which no further charges will be applied.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">1.2</span>
                            <span>
                                <strong className="text-white">Annual Subscriptions.</strong> A cancellation
                                request for an annual subscription will take effect at the end of the current
                                annual subscription term. Access to premium features will remain active until the
                                term expires.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">1.3</span>
                            <span>
                                <strong className="text-white">No Prorated Refunds on Cancellation.</strong> We
                                do not provide prorated refunds or credits for any remaining unused portion of a
                                subscription period following a cancellation, except as expressly provided under
                                Section 2 of this Policy.
                            </span>
                        </li>
                    </ul>
                </section>

                {/* Section 2 — Refund Policy (Direct Subscription) */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        2. Refund Policy — Direct Subscription Purchases
                    </h2>
                    <p className="text-gray-400 mb-3">
                        Subject to the exclusions set forth herein, InnerHug offers a seven (7) day
                        no-questions-asked refund on direct subscription purchases. The following conditions
                        govern refund eligibility:
                    </p>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">2.1</span>
                            <span>
                                <strong className="text-white">Eligibility Window.</strong> To be eligible for a
                                refund, you must submit a refund request within seven (7) calendar days of your
                                initial direct subscription purchase. Requests made after this period will not be
                                considered under this Policy.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">2.2</span>
                            <span>
                                <strong className="text-white">Scope of Policy.</strong> This refund policy
                                applies only to the first charge on a new, directly purchased subscription. It
                                does not apply to: (a) subscription renewals; (b) charges arising from Free Trial
                                auto-renewals; or (c) any purchase made outside the 7-day eligibility window,
                                unless the charge resulted from a verified technical error attributable to
                                InnerHug.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">2.3</span>
                            <span>
                                <strong className="text-white">How to Request a Refund.</strong> To initiate a
                                refund, please contact our support team at{' '}
                                <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                    support@innerhug.in
                                </a>{' '}
                                within the eligible 7-day period, including your registered email address and
                                transaction reference number.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">2.4</span>
                            <span>
                                <strong className="text-white">Technical Errors.</strong> If you have been
                                charged due to a technical error or system malfunction attributable to InnerHug,
                                you may request a refund regardless of the 7-day window. Such requests will be
                                reviewed on a case-by-case basis.
                            </span>
                        </li>
                    </ul>
                </section>

                {/* Section 3 — Refund Processing */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        3. Refund Processing
                    </h2>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">3.1</span>
                            <span>
                                <strong className="text-white">Processing Timeline.</strong> Upon approval of a
                                refund request, we will initiate the refund within one (1) to three (3) business
                                days. The refunded amount will be credited back to the original payment method
                                used at the time of the transaction. Please allow an additional five (5) to seven
                                (7) business days for the funds to appear in your account, depending on your
                                financial institution or card issuer.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">3.2</span>
                            <span>
                                <strong className="text-white">Payment Provider.</strong> All refunds are
                                processed through Razorpay or such other payment gateway as designated by
                                InnerHug from time to time. InnerHug is not responsible for delays caused by your
                                bank, card network, or payment processor.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">3.3</span>
                            <span>
                                <strong className="text-white">Currency.</strong> Refunds will be issued in the
                                same currency as the original transaction. InnerHug is not liable for any
                                exchange rate differences or bank conversion fees.
                            </span>
                        </li>
                    </ul>
                </section>

                {/* Section 4 — Free Trial */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        4. Free Trial
                    </h2>

                    {/* Notice Banner — inside Free Trial section */}
                    <div className="border border-purple-500/40 bg-purple-950/30 rounded-xl p-5 mb-5">
                        <p className="text-purple-300 font-semibold text-sm mb-1">⚠ Important — Free Trial & Auto-Billing</p>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            InnerHug offers a <strong className="text-white">7-day free trial</strong> with full
                            access to premium features at no charge. If you do not cancel before the trial expires,
                            your selected subscription plan will be{' '}
                            <strong className="text-white">automatically charged on the 8th day</strong>. Payments
                            made following the free trial auto-renewal are{' '}
                            <strong className="text-white">not eligible</strong> for a refund under Section 2 of
                            this Policy.
                        </p>
                    </div>

                    <p className="text-gray-400 mb-3">
                        InnerHug may offer eligible users a free trial period of seven (7) days to access
                        premium features of the Service at no cost (&quot;Free Trial&quot;). The following terms
                        govern the Free Trial:
                    </p>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">4.1</span>
                            <span>
                                <strong className="text-white">No Charge During Trial Period.</strong> You will
                                not incur any charges during the 7-day Free Trial. Access to premium features is
                                provided at no cost for the duration of the trial. Please note that a nominal
                                refundable amount of{' '}
                                <strong className="text-white">₹1–₹10</strong> may be temporarily charged to your
                                payment method solely for the purpose of setting up and verifying the auto-pay
                                mandate. This amount is{' '}
                                <strong className="text-white">refunded immediately</strong> upon successful
                                verification and will not be retained by InnerHug.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">4.2</span>
                            <span>
                                <strong className="text-white">Automatic Renewal and Billing.</strong> Upon
                                expiry of the Free Trial, your subscription will automatically convert to a paid
                                plan and the applicable subscription fee will be charged to your designated payment
                                method on the 8th day, unless you have cancelled the trial prior to that date. By
                                initiating the Free Trial, you expressly authorise this automatic charge.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">4.3</span>
                            <span>
                                <strong className="text-white">Cancellation Before Trial Expiry.</strong> You may
                                cancel your Free Trial at any time before the 7-day trial period ends by using the
                                &quot;Cancel&quot; option available within your account settings. If you cancel
                                before the 8th day, no charge will be applied and your access to premium features
                                will cease upon cancellation.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">4.4</span>
                            <span>
                                <strong className="text-white">Non-Refundability of Trial Auto-Charges.</strong>{' '}
                                Any payment processed as a result of the automatic renewal upon expiry of the Free
                                Trial is <strong className="text-white">not eligible for a refund</strong> under
                                Section 2 of this Policy. The 7-day no-questions-asked refund policy applies
                                exclusively to direct subscription purchases and does not extend to charges arising
                                from Free Trial auto-renewals.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-purple-400 mt-0.5 shrink-0">4.5</span>
                            <span>
                                <strong className="text-white">Eligibility.</strong> The Free Trial is available
                                once per user. InnerHug reserves the right to determine eligibility, modify the
                                trial duration, or withdraw the Free Trial offer at any time without prior notice.
                            </span>
                        </li>
                    </ul>
                </section>

                {/* Section 5 — Amendments */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        5. Amendments to This Policy
                    </h2>
                    <p className="text-gray-400">
                        InnerHug reserves the right to amend, update, or modify this Policy at any time at its
                        sole discretion. Any such amendments will become effective immediately upon publication
                        on this page with a revised &quot;Last Updated&quot; date. It is your responsibility to
                        review this Policy periodically. Your continued use of the Service following the posting
                        of changes constitutes your acceptance of the revised Policy. If you do not agree to any
                        amendments, you must discontinue use of the Service and cancel your subscription.
                    </p>
                </section>

                {/* Section 6 — Governing Law */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        6. Governing Law
                    </h2>
                    <p className="text-gray-400">
                        This Policy shall be governed by and construed in accordance with the laws of India,
                        including the Consumer Protection Act, 2019, and the Information Technology Act, 2000, as
                        applicable. Any disputes arising under or in connection with this Policy shall be subject
                        to the exclusive jurisdiction of the competent courts.
                    </p>
                </section>

                {/* Section 7 — Contact */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-3 border-b border-white/10 pb-2">
                        7. Contact Us
                    </h2>
                    <p className="text-gray-400 mb-3">
                        If you have any questions, concerns, or disputes regarding this Policy, or if you wish to
                        submit a refund request, please contact our support team using the details below. We
                        endeavour to respond to all inquiries within two (2) business days.
                    </p>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-1">
                        <p className="text-white font-medium">InnerHug Support</p>
                        <p className="text-gray-400">
                            Email:{' '}
                            <a href="mailto:support@innerhug.in" className="text-purple-400 hover:underline">
                                support@innerhug.in
                            </a>
                        </p>
                    </div>
                </section>

            </div>

            {/* Footer note */}
            <p className="text-xs text-gray-600 mt-16 border-t border-white/5 pt-6">
                © {new Date().getFullYear()} InnerHug. All rights reserved. This Policy forms part of the
                InnerHug Terms of Service and is incorporated herein by reference.
            </p>
        </div>
    );
}