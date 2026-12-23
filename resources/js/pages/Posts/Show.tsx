import { Head, Link } from '@inertiajs/react';

type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function Show({ post }: { post: Post }) {
  const edited = post.updated_at !== post.created_at;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Head title={post.title} />

      <main className="mx-auto max-w-2xl px-6 py-10">
        <Link href="/posts" className="text-sm text-slate-500 hover:underline">
          ← Kembali ke daftar
        </Link>

        <article className="mt-6 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold">{post.title}</h1>
          <p className="mt-2 text-sm text-slate-400">
            Dibuat {formatDate(post.created_at)}
            {edited && ` · Diubah ${formatDate(post.updated_at)}`}
          </p>
          <p className="mt-6 whitespace-pre-wrap leading-relaxed text-slate-700">
            {post.content}
          </p>
        </article>
      </main>
    </div>
  );
}