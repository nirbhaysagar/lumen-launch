import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-lumen-400 to-lumen-600 flex items-center justify-center mb-6 shadow-lg shadow-lumen-500/25">
        <span className="text-white font-bold text-2xl">L</span>
      </div>

      <h1 className="text-4xl font-bold tracking-tight mb-3">
        Your memory. Your context.
      </h1>
      <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-md mb-10">
        Capture anything. Chat with your knowledge. Never lose context again.
      </p>

      <div className="flex gap-4">
        <Link
          href="/capture"
          className="px-6 py-2.5 bg-lumen-500 hover:bg-lumen-600 text-white rounded-lg font-medium transition-colors shadow-md shadow-lumen-500/25"
        >
          Start Capturing
        </Link>
        <Link
          href="/chat"
          className="px-6 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg font-medium transition-colors"
        >
          Chat with Knowledge
        </Link>
      </div>
    </div>
  );
}
