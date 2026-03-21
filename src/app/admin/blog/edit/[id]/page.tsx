'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ArrowLeft, Save, Eye, Tag, Image as ImageIcon, BookOpen } from 'lucide-react';
import { useAdminAuth } from '@/hooks/useAdminAuth';

function slugify(text: string): string {
  return text.toLowerCase().trim()
    .replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

export default function EditBlogPost() {
  useAdminAuth(); // redirect to /admin if session invalid
  const router   = useRouter();
  const params   = useParams<{ id: string }>();
  const id       = params?.id;
  const editorRef = useRef<HTMLDivElement>(null);

  const [title, setTitle]               = useState('');
  const [slug, setSlug]                 = useState('');
  const [slugEdited, setSlugEdited]     = useState(false);
  const [excerpt, setExcerpt]           = useState('');
  const [coverImage, setCoverImage]     = useState('');
  const [category, setCategory]         = useState('');
  const [tags, setTags]                 = useState<string[]>([]);
  const [tagInput, setTagInput]         = useState('');
  const [loading, setLoading]           = useState<'draft' | 'publish' | 'init' | null>('init');
  const [error, setError]               = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  const uploadFile = async (file: File): Promise<string | null> => {
    try {
      setUploadingImg(true);
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      return data.url;
    } catch (e) {
      console.error(e);
      alert('Failed to upload image. Please try again.');
      return null;
    } finally {
      setUploadingImg(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetch(`/api/blogs/${id}?full=true`)
      .then(r => r.json())
      .then(data => {
        if (data.post) {
          const p = data.post;
          setTitle(p.title || '');
          setSlug(p.slug || '');
          setExcerpt(p.excerpt || '');
          setCoverImage(p.coverImage || '');
          setCategory(p.category || '');
          setTags(p.tags || []);
          if (editorRef.current) editorRef.current.innerHTML = p.content || '';
        }
      })
      .catch(() => setError('Failed to load post'))
      .finally(() => setLoading(null));
  }, [id]);

  useEffect(() => {
    if (!slugEdited) setSlug(slugify(title));
  }, [title, slugEdited]);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags(prev => [...prev, t]);
    setTagInput('');
  };
  const removeTag = (t: string) => setTags(prev => prev.filter(x => x !== t));
  const exec = (cmd: string, value?: string) => { document.execCommand(cmd, false, value); editorRef.current?.focus(); };

  const handleSubmit = async (publish: boolean) => {
    const content = editorRef.current?.innerHTML || '';
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      setError('Title, excerpt, and content are required.'); return;
    }
    setError('');
    setLoading(publish ? 'publish' : 'draft');

    try {
      const res = await fetch(`/api/blogs/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(), slug, excerpt: excerpt.trim(), content,
          coverImage: coverImage.trim() || undefined,
          category: category.trim() || undefined, tags,
          published: publish,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to update'); return; }
      router.push('/admin/blog');
    } catch {
      setError('Network error — please try again');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0710] text-gray-100">
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0a0710]/90 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/admin/blog" className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <span className="text-white/25 text-sm font-medium">Edit Post</span>
          <div className="flex gap-2">
            <button onClick={() => handleSubmit(false)} disabled={!!loading}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-sm font-medium hover:bg-white/10 transition-colors disabled:opacity-50">
              {loading === 'draft' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
            <button onClick={() => handleSubmit(true)} disabled={!!loading}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-bold transition-colors disabled:opacity-50 shadow-[0_0_20px_rgba(139,92,246,0.4)]">
              {loading === 'publish' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <Eye className="w-3.5 h-3.5" /> Update & Publish
            </button>
          </div>
        </div>
      </div>

      {loading === 'init' ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
            <input type="text" placeholder="Post title…" value={title} onChange={e => setTitle(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-white text-3xl font-serif font-bold placeholder-white/20" />
            <div className="flex flex-wrap gap-1 p-2 rounded-xl bg-white/[0.04] border border-white/[0.08]">
              {[['B','bold','font-bold'],['I','italic','italic'],['U','underline','underline']].map(([l,c,cls]) => (
                <button key={c} onMouseDown={e=>{e.preventDefault();exec(c)}}
                  className={`w-8 h-8 rounded-lg text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors ${cls}`}>{l}</button>
              ))}
              <div className="w-px bg-white/10 mx-1 self-stretch" />
              {['h2','h3'].map(t => (
                <button key={t} onMouseDown={e=>{e.preventDefault();exec('formatBlock',t)}}
                  className="px-2 h-8 rounded-lg text-xs text-white/60 hover:bg-white/10 hover:text-white transition-colors font-bold uppercase">{t.toUpperCase()}</button>
              ))}
              <button onMouseDown={e=>{e.preventDefault();exec('insertUnorderedList')}} className="px-2 h-8 rounded-lg text-xs text-white/60 hover:bg-white/10 hover:text-white transition-colors">•List</button>
              <button onMouseDown={e=>{e.preventDefault();exec('insertOrderedList')}} className="px-2 h-8 rounded-lg text-xs text-white/60 hover:bg-white/10 hover:text-white transition-colors">1.List</button>
            </div>
            <div ref={editorRef} contentEditable suppressContentEditableWarning
              className="min-h-[500px] outline-none text-white/80 text-[15px] leading-relaxed
                [&_h2]:text-2xl [&_h2]:font-serif [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-6 [&_h2]:mb-3
                [&_h3]:text-xl [&_h3]:font-serif [&_h3]:font-semibold [&_h3]:text-white [&_h3]:mt-5 [&_h3]:mb-2
                [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4
                [&_strong]:text-white [&_em]:text-white/70
                [&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-4 [&_img]:border [&_img]:border-white/10"
              data-placeholder="Start writing…"
              onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();exec('insertHTML','<p><br></p>');}}}
              onPaste={e => {
                const items = Array.from(e.clipboardData.items);
                const imgItem = items.find(i => i.type.startsWith('image/'));
                if (imgItem) {
                  e.preventDefault();
                  const file = imgItem.getAsFile();
                  if (file) {
                    const url = URL.createObjectURL(file);
                    const id = `img-${Date.now()}`;
                    exec('insertHTML', `<img id="${id}" src="${url}" alt="Uploading..." style="max-width:100%;border-radius:12px;margin:16px 0;opacity:0.5;transition:opacity 0.2s;" /><p><br></p>`);
                    
                    uploadFile(file).then(uploadedUrl => {
                      const img = document.getElementById(id) as HTMLImageElement;
                      if (img && uploadedUrl) {
                        img.src = uploadedUrl;
                        img.alt = 'Pasted image';
                        img.style.opacity = '1';
                        img.removeAttribute('id');
                      } else if (img && !uploadedUrl) {
                        img.remove();
                      }
                    });
                  }
                  return;
                }
                const html = e.clipboardData.getData('text/html');
                if (html) {
                  e.preventDefault();
                  exec('insertHTML', html);
                }
              }}
            />
          </div>
          <aside className="space-y-5">
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-3">
              <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5" /> SEO
              </h3>
              <div>
                <label className="block text-xs text-white/40 mb-1">URL Slug</label>
                <div className="flex items-center gap-1 bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2">
                  <span className="text-white/20 text-xs shrink-0">/blog/</span>
                  <input type="text" value={slug} onChange={e=>{setSlug(e.target.value);setSlugEdited(true)}}
                    className="bg-transparent outline-none text-white/70 text-xs flex-1 min-w-0" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1">Excerpt</label>
                <textarea rows={3} value={excerpt} onChange={e=>setExcerpt(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/70 text-xs resize-none placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-3">
              <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5" /> Cover
              </h3>
              <input type="url" value={coverImage} onChange={e=>setCoverImage(e.target.value)} placeholder="https://… image URL"
                className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/70 text-xs placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
              {coverImage && (
                <div className="h-28 rounded-lg overflow-hidden bg-white/[0.04]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverImage} alt="preview" className="w-full h-full object-cover" onError={e=>e.currentTarget.style.display='none'} />
                </div>
              )}
            </div>
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-3">
              <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider flex items-center gap-2">
                <Tag className="w-3.5 h-3.5" /> Category & Tags
              </h3>
              <input type="text" value={category} onChange={e=>setCategory(e.target.value)} placeholder="e.g. Wellness"
                className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/70 text-xs placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
              <div className="flex gap-1">
                <input type="text" value={tagInput} onChange={e=>setTagInput(e.target.value)}
                  onKeyDown={e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();addTag();}}}
                  placeholder="Add tag + Enter"
                  className="flex-1 bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/70 text-xs placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
                <button onClick={addTag} className="px-3 py-2 rounded-lg bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs hover:bg-purple-600/50 transition-colors">+</button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <span key={t} className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300/70">
                    #{t}<button onClick={()=>removeTag(t)} className="text-white/30 hover:text-white ml-0.5">×</button>
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
