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
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-fg-2">ページが見つかりませんでした。</p>
      <Link to="/" className="mt-4 inline-block text-fg underline underline-offset-4">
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
      <body className="min-h-screen bg-canvas font-sans text-fg antialiased">
        <header className="border-b border-line bg-sunken">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
            <Link to="/" className="text-base font-medium">
              SQL ドリル
            </Link>
            <span className="text-xs text-fg-3">PostgreSQL がブラウザの中で動きます</span>
          </div>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
