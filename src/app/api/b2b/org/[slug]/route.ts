import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseService';

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const { slug } = await Promise.resolve(params);

  if (!slug) {
    return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('organizations')
    .select('id, name, slug, type, logo_url')
    .eq('slug', slug.toLowerCase())
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
  }

  return NextResponse.json({ organization: data });
}
