'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Loader2, ArrowLeft, Save, Eye, Tag, Image as ImageIcon, BookOpen,
  Code, ImagePlus, Link2, Minus, Quote, List, ListOrdered, AlignLeft,
} from 'lucide-react';
import { useAdminAuth } from '@/hooks/useAdminAuth';

function slugify(text: string): string {
  return text.toLowerCase().trim()
    .replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

type ViewMode = 'visual' | 'html';

// ─── Toolbar button ────────────────────────────────────────────────────────────
function Btn({ onClick, title, active, children }: {
  onClick: () => void; title: string; active?: boolean; children: React.ReactNode;
}) {
  return (
    <button type="button" onMouseDown={e => { e.preventDefault(); onClick(); }} title={title}
      className={`min-w-[32px] h-8 px-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-1
        ${active
          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
          : 'text-white/55 hover:bg-white/10 hover:text-white'}`}>
      {children}
    </button>
  );
}

import { useParams } from 'next/navigation';

export default function EditBlogPost() {
  useAdminAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const editorRef = useRef<HTMLDivElement>(null);

  const [title, setTitle]           = useState('');
  const [slug, setSlug]             = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt]       = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory]     = useState('');
  const [tagInput, setTagInput]     = useState('');
  const [tags, setTags]             = useState<string[]>([]);
  const [loading, setLoading]       = useState<'draft' | 'publish' | 'init' | null>('init');
  const [error, setError]           = useState('');
  const [viewMode, setViewMode]     = useState<ViewMode>('visual');
  const [htmlSource, setHtmlSource] = useState('');
  const [showImgModal, setShowImgModal] = useState(false);
  const [imgUrl, setImgUrl]         = useState('');
  const [imgAlt, setImgAlt]         = useState('');
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl]       = useState('');
  const [linkText, setLinkText]     = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savedRange, setSavedRange] = useState<Range | null>(null);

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
          setHtmlSource(p.content || '');
        }
      })
      .catch(() => setError('Failed to load post'))
      .finally(() => setLoading(null));
  }, [id]);

  useEffect(() => {
    if (!slugEdited) setSlug(slugify(title));
  }, [title, slugEdited]);

  const initialized = useRef(false);
  useEffect(() => {
    if (loading === null && editorRef.current && !initialized.current) {
      editorRef.current.innerHTML = htmlSource;
      initialized.current = true;
    }
  }, [loading, htmlSource]);

  const exec = useCallback((cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  }, []);

  // ── Switch to HTML view: capture visual content ───────────────────────────
  const switchToHtml = () => {
    if (editorRef.current) setHtmlSource(editorRef.current.innerHTML);
    setViewMode('html');
  };

  // ── Switch back to visual: apply HTML source ──────────────────────────────
  const switchToVisual = () => {
    if (editorRef.current) editorRef.current.innerHTML = htmlSource;
    setViewMode('visual');
    setTimeout(() => editorRef.current?.focus(), 50);
  };

  // ── Modals & Selection ────────────────────────────────────────────────────
  const openModal = (type: 'image' | 'link') => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) setSavedRange(sel.getRangeAt(0));
    if (type === 'image') setShowImgModal(true);
    if (type === 'link') setShowLinkModal(true);
  };

  const restoreSelection = () => {
    if (savedRange) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(savedRange);
    } else {
      editorRef.current?.focus();
    }
  };

  // ── Insert image ──────────────────────────────────────────────────────────
  const insertImage = () => {
    if (!imgUrl.trim()) return;
    const alt = imgAlt.trim() || 'image';
    setShowImgModal(false);
    setTimeout(() => {
      restoreSelection();
      exec('insertHTML', `<img src="${imgUrl.trim()}" alt="${alt}" style="max-width:100%;border-radius:12px;margin:16px 0;" /><p><br></p>`);
      setImgUrl(''); setImgAlt(''); setSavedRange(null);
    }, 0);
  };

  // ── Insert link ───────────────────────────────────────────────────────────
  const insertLink = () => {
    if (!linkUrl.trim()) return;
    const text = linkText.trim() || linkUrl.trim();
    setShowLinkModal(false);
    setTimeout(() => {
      restoreSelection();
      exec('insertHTML', `<a href="${linkUrl.trim()}" target="_blank" rel="noopener noreferrer">${text}</a>`);
      setLinkUrl(''); setLinkText(''); setSavedRange(null);
    }, 0);
  };

  // ── Insert code block ─────────────────────────────────────────────────────
  const insertCode = () => {
    exec('insertHTML', '<pre><code>// paste your code here</code></pre><p><br></p>');
  };

  // ── Insert divider ────────────────────────────────────────────────────────
  const insertHr = () => exec('insertHTML', '<hr /><p><br></p>');

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags(prev => [...prev, t]);
    setTagInput('');
  };
  const removeTag = (t: string) => setTags(prev => prev.filter(x => x !== t));

  const getContent = (): string => {
    if (viewMode === 'html') return htmlSource;
    return editorRef.current?.innerHTML || '';
  };

  const handleSubmit = async (publish: boolean) => {
    const content = getContent();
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
          title: title.trim(), slug: slug.trim(), excerpt: excerpt.trim(), content,
          coverImage: coverImage.trim() || undefined,
          category: category.trim() || undefined, tags, published: publish,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to save'); return; }
      router.push('/admin/blog');
    } catch { setError('Network error'); } finally { setLoading(null); }
  };

  return (
    <div className="min-h-screen bg-[#0a0710] text-gray-100">
      {loading === 'init' ? (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        </div>
      ) : (
        <>
      {/* ── Top bar ── */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0d0b14]/95 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/admin/blog" className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Back</span>
          </Link>
          <span className="text-white/25 text-sm font-medium truncate">Edit Blog Post</span>
          <div className="flex gap-2 shrink-0">
            <button onClick={() => handleSubmit(false)} disabled={!!loading}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-sm font-medium hover:bg-white/10 transition-colors disabled:opacity-50">
              {loading === 'draft' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Draft</span>
            </button>
            <button onClick={() => handleSubmit(true)} disabled={!!loading}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-bold transition-colors disabled:opacity-50 shadow-[0_0_20px_rgba(139,92,246,0.4)]">
              {loading === 'publish' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
              Update & Publish
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        {/* ── Main editor ── */}
        <div className="space-y-5 min-w-0">
          {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

          {/* Title */}
          <input type="text" placeholder="Post title…" value={title} onChange={e => setTitle(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-white text-2xl sm:text-3xl font-serif font-bold placeholder-white/20" />

          {/* ── Toolbar ── */}
          <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] overflow-hidden">
            {/* Row 1 — Formatting */}
            <div className="flex flex-wrap items-center gap-0.5 p-1.5 border-b border-white/[0.06]">
              <Btn onClick={() => exec('bold')} title="Bold"><strong>B</strong></Btn>
              <Btn onClick={() => exec('italic')} title="Italic"><em>I</em></Btn>
              <Btn onClick={() => exec('underline')} title="Underline"><span className="underline">U</span></Btn>
              <Btn onClick={() => exec('strikeThrough')} title="Strikethrough"><span className="line-through">S</span></Btn>
              <div className="w-px bg-white/10 mx-1 self-stretch h-5 my-auto" />
              <Btn onClick={() => exec('formatBlock', 'h2')} title="Heading 2"><span className="text-xs font-black">H2</span></Btn>
              <Btn onClick={() => exec('formatBlock', 'h3')} title="Heading 3"><span className="text-xs font-black">H3</span></Btn>
              <Btn onClick={() => exec('formatBlock', 'h4')} title="Heading 4"><span className="text-xs font-black">H4</span></Btn>
              <Btn onClick={() => exec('formatBlock', 'p')} title="Paragraph"><AlignLeft className="w-3.5 h-3.5" /></Btn>
              <div className="w-px bg-white/10 mx-1 self-stretch h-5 my-auto" />
              <Btn onClick={() => exec('insertUnorderedList')} title="Bullet List"><List className="w-3.5 h-3.5" /></Btn>
              <Btn onClick={() => exec('insertOrderedList')} title="Numbered List"><ListOrdered className="w-3.5 h-3.5" /></Btn>
              <Btn onClick={() => exec('formatBlock', 'blockquote')} title="Blockquote"><Quote className="w-3.5 h-3.5" /></Btn>
              <div className="w-px bg-white/10 mx-1 self-stretch h-5 my-auto" />
              <Btn onClick={insertHr} title="Divider line"><Minus className="w-3.5 h-3.5" /></Btn>
              <Btn onClick={insertCode} title="Code block"><Code className="w-3.5 h-3.5" /></Btn>
              <Btn onClick={() => openModal('image')} title="Insert image"><ImagePlus className="w-3.5 h-3.5" /></Btn>
              <Btn onClick={() => openModal('link')} title="Insert link"><Link2 className="w-3.5 h-3.5" /></Btn>
              <div className="flex-1" />
              {/* Visual / HTML toggle */}
              <div className="flex items-center bg-white/[0.05] rounded-lg p-0.5 gap-0.5">
                <button type="button" onClick={() => viewMode === 'html' && switchToVisual()}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${viewMode === 'visual' ? 'bg-purple-600 text-white' : 'text-white/40 hover:text-white'}`}>
                  Visual
                </button>
                <button type="button" onClick={() => viewMode === 'visual' && switchToHtml()}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1 ${viewMode === 'html' ? 'bg-purple-600 text-white' : 'text-white/40 hover:text-white'}`}>
                  <Code className="w-3 h-3" /> HTML
                </button>
              </div>
            </div>

            {/* EditorArea */}
            {viewMode === 'visual' ? (
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                id="blog-editor"
                className="min-h-[520px] p-5 outline-none text-white/80 text-[15px] leading-relaxed
                  [&_h2]:text-white [&_h2]:text-2xl [&_h2]:font-serif [&_h2]:font-bold [&_h2]:mt-7 [&_h2]:mb-3 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-white/10
                  [&_h3]:text-white [&_h3]:text-xl [&_h3]:font-serif [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2
                  [&_h4]:text-white/90 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:mt-5 [&_h4]:mb-2
                  [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4
                  [&_li]:mb-1 [&_li]:text-white/75
                  [&_blockquote]:border-l-4 [&_blockquote]:border-purple-500/50 [&_blockquote]:pl-4 [&_blockquote]:text-white/50 [&_blockquote]:italic [&_blockquote]:mb-4 [&_blockquote]:py-1
                  [&_code]:bg-purple-400/10 [&_code]:text-purple-300 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono
                  [&_pre]:bg-[#1a1525] [&_pre]:border [&_pre]:border-white/[0.08] [&_pre]:rounded-xl [&_pre]:p-4 [&_pre]:overflow-x-auto [&_pre]:mb-4 [&_pre]:mt-1
                  [&_pre_code]:bg-transparent [&_pre_code]:text-green-300/90 [&_pre_code]:text-sm
                  [&_strong]:text-white [&_em]:text-white/75
                  [&_a]:text-purple-400 [&_a]:underline
                  [&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-4 [&_img]:border [&_img]:border-white/10
                  [&_hr]:border-none [&_hr]:h-px [&_hr]:bg-white/10 [&_hr]:my-6
                  [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-white/10 [&_th]:px-3 [&_th]:py-2 [&_th]:bg-white/[0.05] [&_th]:text-white
                  [&_td]:border [&_td]:border-white/[0.08] [&_td]:px-3 [&_td]:py-2 [&_td]:text-white/65"
                data-placeholder="Start writing… Paste images, type headings, insert code blocks."
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    const sel = window.getSelection();
                    if (sel?.anchorNode) {
                      const block = (sel.anchorNode as HTMLElement).closest?.('li,blockquote,pre');
                      if (!block) { e.preventDefault(); exec('insertHTML', '<p><br></p>'); }
                    }
                  }
                }}
                onPaste={e => {
                  // Allow pasting HTML directly
                  const html = e.clipboardData.getData('text/html');
                  if (html) {
                    e.preventDefault();
                    exec('insertHTML', html);
                  }
                  // Images pasted from clipboard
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
                  }
                }}
              />
            ) : (
              <textarea
                value={htmlSource}
                onChange={e => setHtmlSource(e.target.value)}
                spellCheck={false}
                className="w-full min-h-[520px] p-5 bg-[#0f0c1a] text-green-300/80 font-mono text-[13px] leading-relaxed outline-none resize-none"
                placeholder="<p>Edit raw HTML here…</p>"
              />
            )}

            <style>{`
              [contenteditable]:empty:before {
                content: attr(data-placeholder); color: rgba(255,255,255,0.12); pointer-events: none;
              }
            `}</style>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <aside className="space-y-4">
          {/* SEO */}
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-3">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" /> SEO
            </h3>
            <div>
              <label className="block text-[11px] text-white/35 mb-1.5">URL Slug</label>
              <div className="flex items-center bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 gap-1">
                <span className="text-white/20 text-[11px] shrink-0">/blog/</span>
                <input type="text" value={slug} onChange={e => { setSlug(e.target.value); setSlugEdited(true); }}
                  className="bg-transparent outline-none text-white/65 text-[11px] flex-1 min-w-0" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-white/35 mb-1.5">Excerpt (meta description)</label>
              <textarea rows={3} value={excerpt} onChange={e => setExcerpt(e.target.value)}
                placeholder="150–160 chars for Google…"
                className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/65 text-[12px] resize-none placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
              <p className={`text-[10px] mt-1 text-right ${excerpt.length > 160 ? 'text-red-400' : 'text-white/20'}`}>
                {excerpt.length}/160
              </p>
            </div>
          </div>

          {/* Cover */}
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-3">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5" /> Cover Image
            </h3>
            <input type="url" value={coverImage} onChange={e => setCoverImage(e.target.value)} placeholder="https://… image URL"
              className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/65 text-[12px] placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
            
            <div className="relative">
              <input type="file" accept="image/*" disabled={uploadingImg} onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  uploadFile(file).then(url => {
                    if (url) setCoverImage(url);
                  });
                }
              }} className="block w-full text-[11px] text-white/60 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-purple-600/20 file:text-purple-400 hover:file:bg-purple-600/30 transition-colors cursor-pointer disabled:opacity-50" />
            </div>

            {coverImage && (
              <div className="h-32 rounded-xl overflow-hidden border border-white/[0.08]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverImage} alt="preview" className="w-full h-full object-cover"
                  onError={e => (e.currentTarget.style.display = 'none')} />
              </div>
            )}
          </div>

          {/* Category & Tags */}
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-3">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
              <Tag className="w-3.5 h-3.5" /> Category & Tags
            </h3>
            <input type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Anxiety"
              className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/65 text-[12px] placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
            <div className="flex gap-1.5">
              <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); } }}
                placeholder="tag + Enter"
                className="flex-1 bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-white/65 text-[12px] placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors" />
              <button type="button" onClick={addTag}
                className="px-3 py-2 rounded-lg bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs hover:bg-purple-600/50 transition-colors">
                +
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.map(t => (
                <span key={t} className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300/70">
                  #{t}
                  <button type="button" onClick={() => removeTag(t)} className="text-white/30 hover:text-white ml-0.5">×</button>
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* ── Image Insert Modal ── */}
      {showImgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#15101f] border border-white/[0.1] rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-white font-semibold mb-4">Insert Image</h3>
            <div className="space-y-3">
              <input type="url" value={imgUrl} onChange={e => setImgUrl(e.target.value)}
                placeholder="https://… image URL" autoFocus
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2.5 text-white text-sm placeholder-white/25 outline-none focus:border-purple-500/50 transition-colors" />
              
              <div className="relative">
                <input type="file" accept="image/*" disabled={uploadingImg} onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    uploadFile(file).then(url => {
                      if (url) setImgUrl(url);
                    });
                  }
                }} className="block w-full text-sm text-white/60 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600/20 file:text-purple-400 hover:file:bg-purple-600/30 transition-colors cursor-pointer disabled:opacity-50" />
              </div>

              <input type="text" value={imgAlt} onChange={e => setImgAlt(e.target.value)}
                placeholder="Alt text (for accessibility & SEO)"
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2.5 text-white text-sm placeholder-white/25 outline-none focus:border-purple-500/50 transition-colors" />
              {imgUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgUrl} alt="preview" className="w-full h-40 object-cover rounded-xl border border-white/10"
                   onError={e => (e.currentTarget.style.display = 'none')} />
              )}
            </div>
            <div className="flex gap-2 mt-5">
              <button type="button" onClick={() => { setShowImgModal(false); setImgUrl(''); setImgAlt(''); }}
                className="flex-1 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-sm text-white/60 hover:text-white transition-colors">
                Cancel
              </button>
              <button type="button" onClick={insertImage} disabled={!imgUrl.trim() || uploadingImg}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-bold text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {uploadingImg ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {uploadingImg ? 'Uploading...' : 'Insert Image'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Link Insert Modal ── */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#15101f] border border-white/[0.1] rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-white font-semibold mb-4">Insert Link</h3>
            <div className="space-y-3">
              <input type="url" value={linkUrl} onChange={e => setLinkUrl(e.target.value)}
                placeholder="https://…" autoFocus
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2.5 text-white text-sm placeholder-white/25 outline-none focus:border-purple-500/50 transition-colors" />
              <input type="text" value={linkText} onChange={e => setLinkText(e.target.value)}
                placeholder="Link text (optional)"
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2.5 text-white text-sm placeholder-white/25 outline-none focus:border-purple-500/50 transition-colors" />
            </div>
            <div className="flex gap-2 mt-5">
              <button type="button" onClick={() => { setShowLinkModal(false); setLinkUrl(''); setLinkText(''); }}
                className="flex-1 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-sm text-white/60 hover:text-white transition-colors">
                Cancel
              </button>
              <button type="button" onClick={insertLink} disabled={!linkUrl.trim()}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-bold text-white transition-colors disabled:opacity-50">
                Insert Link
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
