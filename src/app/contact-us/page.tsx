import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the InnerHug team for support, billing inquiries, or general questions. We are here to help.',
  alternates: { canonical: '/contact-us' },
};

export default function ContactUs() {
    return (
        <div className="max-w-4xl mx-auto py-24 px-4 sm:px-6 lg:px-8 text-gray-300">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 mb-8 font-playfair">
                Contact Us
            </h1>

            <div className="bg-[#120e1a] rounded-2xl border border-white/5 p-8 md:p-12 mb-12 shadow-xl shadow-purple-900/10">
                <h2 className="text-2xl font-semibold text-white mb-6">We'd love to hear from you</h2>
                <p className="mb-8 text-gray-400 leading-relaxed">
                    Whether you have a question about InnerHug, need technical support, or want to provide feedback, our team is ready to assist you.
                </p>

                <div className="space-y-8">
                    <div>
                        <h3 className="text-lg font-medium text-purple-300 mb-2">Customer Support</h3>
                        <p className="text-sm">
                            For assistance with your account, billing, or general inquiries, please email us at:
                        </p>
                        <a href="mailto:support@innerhug.in" className="text-white hover:text-pink-400 transition-colors font-medium break-all mt-1 inline-block">
                            support@innerhug.in
                        </a>
                    </div>



                </div>
            </div>
        </div>
    );
}
