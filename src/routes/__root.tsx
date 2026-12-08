import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'SQL ドリル' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p>ページが見つかりませんでした。</p>
      <Link to="/" className="text-sky-400 underline">
        問題一覧へ戻る
      </Link>
    </main>
  ),
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <header className="border-b border-slate-800">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
            <Link to="/" className="text-lg font-bold tracking-tight">
              SQL ドリル
            </Link>
            <span className="text-xs text-slate-400">PostgreSQL がブラウザの中で動きます</span>
          </div>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
