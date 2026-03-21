import fs from 'fs';

let content = fs.readFileSync('src/app/admin/blog/new/page.tsx', 'utf-8');

// Replace standard exports
content = content.replace(
  "export default function NewBlogPost() {",
  "import { useParams } from 'next/navigation';\n\nexport default function EditBlogPost() {"
);

// Add router and params
content = content.replace(
  "const router = useRouter();",
  "const router = useRouter();\n  const params = useParams<{ id: string }>();\n  const id = params?.id;"
);

// Modify loading state
content = content.replace(
  "const [loading, setLoading]       = useState<'draft' | 'publish' | null>(null);",
  "const [loading, setLoading]       = useState<'draft' | 'publish' | 'init' | null>('init');"
);

// Inject fetching hook
const fetchEffect = `
  useEffect(() => {
    if (!id) return;
    fetch(\`/api/blogs/\${id}?full=true\`)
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
`;

content = content.replace(
  "useEffect(() => {\n    if (!slugEdited) setSlug(slugify(title));",
  fetchEffect + "\n  useEffect(() => {\n    if (!slugEdited) setSlug(slugify(title));"
);

// Update POST -> PATCH
content = content.replace(
  "const res = await fetch('/api/blogs', {",
  "const res = await fetch(`/api/blogs/${id}`, {"
);
content = content.replace("method: 'POST',", "method: 'PATCH',");

// Wrap the main content returned
// It starts with 'return (\n    <div className="min-h-screen bg-[#0a0710] text-gray-100">'
const returnStmt = 'return (\n    <div className="min-h-screen bg-[#0a0710] text-gray-100">';
const newReturn = `return (
    <div className="min-h-screen bg-[#0a0710] text-gray-100">
      {loading === 'init' ? (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        </div>
      ) : (
        <>`;

content = content.replace(returnStmt, newReturn);
// The very end of the file is '</div>\n  );\n}'
content = content.replace('    </div>\n  );\n}', '        </>\n      )}\n    </div>\n  );\n}');

// Update textual labels
content = content.replace('New BlogPost', 'Edit BlogPost');
content = content.replace('New Blog Post', 'Edit Blog Post');
content = content.replace(/'publish' \? <Loader2 className="w-3.5 h-3.5 animate-spin" \/> : <Eye className="w-3.5 h-3.5" \/>}\n              Publish/, "'publish' ? <Loader2 className=\"w-3.5 h-3.5 animate-spin\" /> : <Eye className=\"w-3.5 h-3.5\" />}\n              Update & Publish");

fs.writeFileSync('src/app/admin/blog/edit/[id]/page.tsx', content);

console.log('Done');
