import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-lumen-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            L
          </div>
          <h1 className="text-4xl font-bold">Lumen</h1>
        </div>
        
        <p className="text-xl text-gray-400 mb-8">
          Your memory. Your context. Your Lumen.
        </p>
        
        <p className="text-gray-500 mb-12">
          Capture conversations from ChatGPT, Claude, and other AI tools. 
          Automatically summarize them into structured knowledge. 
          Feed that context back into new sessions.
        </p>
        
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 bg-lumen-500 hover:bg-lumen-600 text-white rounded-lg font-medium transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
          >
            Dashboard
          </Link>
        </div>
        
        <div className="mt-16 grid grid-cols-3 gap-8 text-left">
          <div>
            <div className="text-lumen-500 text-2xl mb-2">capture</div>
            <p className="text-sm text-gray-500">
              Automatically capture conversations from ChatGPT, Claude, and more.
            </p>
          </div>
          <div>
            <div className="text-lumen-500 text-2xl mb-2">remember</div>
            <p className="text-sm text-gray-500">
              AI-powered summarization creates structured knowledge from your chats.
            </p>
          </div>
          <div>
            <div className="text-lumen-500 text-2xl mb-2">recall</div>
            <p className="text-sm text-gray-500">
              Chat with your captured content. Get answers with source attribution.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
