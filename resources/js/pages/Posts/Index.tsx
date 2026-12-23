import { Head, Link, router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function Index({
  posts,
  search,
}: {
  posts: Post[] | null;
  search?: string;
}) {
  const list = posts ?? [];
  const form = useForm({ title: '', content: '' });
  const editForm = useForm({ title: '', content: '' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [query, setQuery] = useState(search ?? '');

  function doSearch(e: FormEvent) {
    e.preventDefault();
    router.get('/posts', { search: query }, { preserveState: true, replace: true });
  }

  function resetSearch() {
    setQuery('');
    router.get('/posts', {}, { preserveState: true, replace: true });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    form.post('/posts', { onSuccess: () => form.reset() });
  }

  function startEdit(post: Post) {
    editForm.clearErrors();
    setEditingId(post.id);
    editForm.setData({ title: post.title, content: post.content });
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    editForm.put(`/posts/${editingId}`, {
      onSuccess: () => setEditingId(null),
    });
  }

  function remove(id: number) {
    if (confirm('Hapus post ini?')) {
      router.delete(`/posts/${id}`);
    }
  }

  const input =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Head title="Posts" />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-5">
          <h1 className="text-xl font-bold">Catatan Saya</h1>
          <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
            {list.length} post
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-8 px-6 py-8">
        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold">Tulis post baru</h2>

          <div>
            <input
              className={input}
              placeholder="Judul"
              value={form.data.title}
              onChange={(e) => form.setData('title', e.target.value)}
            />
            {form.errors.title && (
              <p className="mt-1 text-sm text-red-600">{form.errors.title}</p>
            )}
          </div>

          <div>
            <textarea
              className={input}
              rows={3}
              placeholder="Isi post..."
              value={form.data.content}
              onChange={(e) => form.setData('content', e.target.value)}
            />
            {form.errors.content && (
              <p className="mt-1 text-sm text-red-600">{form.errors.content}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={form.processing}
            className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {form.processing ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>

        <form onSubmit={doSearch} className="flex gap-2">
          <input
            className={input}
            placeholder="Cari judul post..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
          >
            Cari
          </button>
          {search && (
            <button
              type="button"
              onClick={resetSearch}
              className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100"
            >
              Reset
            </button>
          )}
        </form>

        {list.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            {search
              ? `Tidak ada post dengan judul "${search}".`
              : 'Belum ada post. Tulis yang pertama di atas.'}
          </div>
        ) : (
          <ul className="space-y-4">
            {list.map((post) =>
              editingId === post.id ? (
                <li
                  key={post.id}
                  className="rounded-xl border border-red-200 bg-white p-5 shadow-sm"
                >
                  <form onSubmit={saveEdit} className="space-y-3">
                    <div>
                      <input
                        className={input}
                        value={editForm.data.title}
                        onChange={(e) => editForm.setData('title', e.target.value)}
                      />
                      {editForm.errors.title && (
                        <p className="mt-1 text-sm text-red-600">{editForm.errors.title}</p>
                      )}
                    </div>
                    <div>
                      <textarea
                        className={input}
                        rows={3}
                        value={editForm.data.content}
                        onChange={(e) => editForm.setData('content', e.target.value)}
                      />
                      {editForm.errors.content && (
                        <p className="mt-1 text-sm text-red-600">{editForm.errors.content}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={editForm.processing}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                </li>
              ) : (
                <li
                  key={post.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="text-lg font-semibold">
                    <Link href={`/posts/${post.id}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatDate(post.created_at)}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap text-slate-700">
                    {post.content}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => startEdit(post)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(post.id)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
      </main>
    </div>
  );
}