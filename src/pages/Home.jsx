import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="min-h-[100svh] w-full bg-zinc-50">
      <div className="mx-auto w-full max-w-md px-4 py-8 text-left">
        <h1 className="text-2xl font-semibold text-zinc-900">Home</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Open the chat UI to start a conversation.
        </p>

        <div className="mt-6">
          <Link
            to="/chat"
            className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40 active:translate-y-[1px]"
          >
            Go to Chat
          </Link>
        </div>
      </div>
    </div>
  )
}

