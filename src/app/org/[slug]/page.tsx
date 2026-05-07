import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { supabase } from "@/lib/supabaseService";

async function getOrganization(slug: string) {
  const { data, error } = await supabase
    .from('organizations')
    .select('id, name, slug, type, logo_url')
    .eq('slug', slug.toLowerCase())
    .single();
    
  if (error || !data) return null;
  return data;
}

export default async function BrandedOrgPage({ params }: { params: { slug: string } }) {
  const { slug } = await Promise.resolve(params);
  const org = await getOrganization(slug);

  if (!org) {
    notFound();
  }

  const isCollege = org.type === 'COLLEGE';

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex flex-col items-center justify-center p-4">
      {/* Background decoration based on org type */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        {isCollege ? (
          <>
             <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-indigo-100/50 to-blue-100/50 blur-3xl" />
             <div className="absolute bottom-[10%] -right-[10%] w-[60%] h-[60%] rounded-full bg-gradient-to-tl from-purple-100/50 to-pink-100/50 blur-3xl" />
          </>
        ) : (
          <>
             <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-teal-100/50 to-emerald-100/50 blur-3xl" />
             <div className="absolute bottom-[10%] -right-[10%] w-[60%] h-[60%] rounded-full bg-gradient-to-tl from-blue-100/50 to-cyan-100/50 blur-3xl" />
          </>
        )}
      </div>

      <div className="relative z-10 w-full max-w-lg text-center">
        {/* Partner Header */}
        <div className="flex items-center justify-center space-x-2 text-sm font-medium text-gray-500 mb-8 uppercase tracking-widest">
          <span>Partnered with</span>
          <Image src="/icon.png" alt="InnerHug" width={20} height={20} className="object-contain" />
          <span className="font-bold text-gray-800">InnerHug</span>
        </div>

        {/* Big Company Logo */}
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-gray-200/50 border border-white mb-10 flex items-center justify-center min-h-[200px]">
          {org.logo_url ? (
             <img src={org.logo_url} alt={org.name} className="max-w-[250px] max-h-[120px] object-contain" />
          ) : (
             <h1 className="text-4xl font-bold text-gray-800">{org.name}</h1>
          )}
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
          Welcome to your {isCollege ? 'Campus' : 'Corporate'} Wellness Portal
        </h2>
        <p className="text-gray-500 mb-10 text-lg">
          {org.name} has partnered with InnerHug to provide you with premium, 100% anonymous mental wellness support.
        </p>

        <div className="space-y-4">
          <Link href={`/login?org=${org.slug}`} className="block w-full bg-gray-900 text-white py-4 rounded-2xl font-semibold hover:bg-gray-800 transition-all flex items-center justify-center space-x-2 group">
            <span>Continue to Login</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <div className="text-sm text-gray-400 mt-4">
            New here? Check your {isCollege ? 'student' : 'work'} email for an invite link.
          </div>
        </div>
      </div>
    </div>
  );
}
