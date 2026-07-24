'use client';

import { useState, useEffect, useRef } from 'react';

interface Chain {
  id: string;
  name: string;
  description?: string;
  node_count: number;
  created_at: string;
}

interface Document {
  id: string;
  title: string;
  content: string;
  chunk_count: number;
  created_at: string;
}

interface Node {
  id: string;
  raw_summary: string;
  enhanced_summary?: string;
  intent?: string;
  sentiment?: string;
  entities: string[];
  created_at: string;
}

interface Edge {
  id: string;
  source_node_id: string;
  target_node_id: string;
  relationship: string;
  confidence: number;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
}

export default function DashboardPage() {
  const [chains, setChains] = useState<Chain[]>([]);
  const [activeChain, setActiveChain] = useState<Chain | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [captureText, setCaptureText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [captureLoading, setCaptureLoading] = useState(false);
  const [view, setView] = useState<'documents' | 'graph'>('documents');
  const [newChainName, setNewChainName] = useState('');
  const [showNewChain, setShowNewChain] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChains();
  }, []);

  useEffect(() => {
    if (activeChain) {
      loadChainData(activeChain.id);
    }
  }, [activeChain]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChains = async () => {
    try {
      const token = localStorage.getItem('lumen_token');
      const res = await fetch('/api/chains', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setChains(data.chains || []);
        if (data.chains?.length > 0 && !activeChain) {
          setActiveChain(data.chains[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load chains:', err);
    }
  };

  const loadChainData = async (chainId: string) => {
    try {
      const token = localStorage.getItem('lumen_token');
      
      // Load documents, nodes, and edges
      const [docsRes, nodesRes] = await Promise.all([
        fetch('/api/documents', { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/nodes?chain_id=${chainId}`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (docsRes.ok) {
        const docsData = await docsRes.json();
        setDocuments(docsData.documents || []);
      }

      if (nodesRes.ok) {
        const nodesData = await nodesRes.json();
        setNodes(nodesData.nodes || []);
        
        // Generate edges from nodes (simplified - will use backend edges later)
        const generatedEdges = generateEdgesFromNodes(nodesData.nodes || []);
        setEdges(generatedEdges);
      }
    } catch (err) {
      console.error('Failed to load chain data:', err);
    }
  };

  const generateEdgesFromNodes = (nodeList: Node[]): Edge[] => {
    const edgeList: Edge[] = [];
    
    for (let i = 0; i < nodeList.length; i++) {
      for (let j = i + 1; j < nodeList.length; j++) {
        const nodeA = nodeList[i];
        const nodeB = nodeList[j];
        
        // Check for shared entities
        const sharedEntities = nodeA.entities.filter(e => 
          nodeB.entities.includes(e)
        );
        
        if (sharedEntities.length > 0) {
          edgeList.push({
            id: `${nodeA.id}-${nodeB.id}`,
            source_node_id: nodeA.id,
            target_node_id: nodeB.id,
            relationship: `shares: ${sharedEntities.join(', ')}`,
            confidence: 0.7,
          });
        }
      }
    }
    
    return edgeList;
  };

  const handleCreateChain = async () => {
    if (!newChainName.trim()) return;
    
    try {
      const token = localStorage.getItem('lumen_token');
      const res = await fetch('/api/chains', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newChainName }),
      });

      if (res.ok) {
        const chain = await res.json();
        setChains(prev => [chain, ...prev]);
        setActiveChain(chain);
        setNewChainName('');
        setShowNewChain(false);
      }
    } catch (err) {
      console.error('Failed to create chain:', err);
    }
  };

  const handleCapture = async () => {
    if (!captureText.trim()) return;
    
    setCaptureLoading(true);
    try {
      const token = localStorage.getItem('lumen_token');
      const res = await fetch('/api/documents/capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          content: captureText,
          chain_id: activeChain?.id,
        }),
      });

      if (res.ok) {
        setCaptureText('');
        if (activeChain) {
          loadChainData(activeChain.id);
        }
      }
    } catch (err) {
      console.error('Capture failed:', err);
    } finally {
      setCaptureLoading(false);
    }
  };

  const handleChat = async () => {
    if (!chatInput.trim() || loading) return;
    
    const userMessage = chatInput.trim();
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const token = localStorage.getItem('lumen_token');
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: data.answer, sources: data.sources },
        ]);
      }
    } catch (err) {
      console.error('Chat failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      action();
    }
  };

  const getIntentColor = (intent?: string) => {
    switch (intent) {
      case 'decision': return 'bg-green-500/20 text-green-400';
      case 'task': return 'bg-yellow-500/20 text-yellow-400';
      case 'idea': return 'bg-purple-500/20 text-purple-400';
      case 'warning': return 'bg-red-500/20 text-red-400';
      case 'question': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <main className="min-h-screen flex">
      {/* Left Sidebar - Chains */}
      <aside className="w-56 border-r border-gray-800 p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-lumen-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            L
          </div>
          <span className="font-semibold">Lumen</span>
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-500 uppercase tracking-wide">Chains</span>
          <button
            onClick={() => setShowNewChain(true)}
            className="text-xs text-lumen-500 hover:text-lumen-400"
          >
            + New
          </button>
        </div>

        {showNewChain && (
          <div className="mb-3 flex gap-1">
            <input
              type="text"
              value={newChainName}
              onChange={(e) => setNewChainName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateChain()}
              placeholder="Chain name..."
              className="flex-1 px-2 py-1 text-sm bg-gray-900 border border-gray-700 rounded focus:outline-none focus:border-lumen-500"
              autoFocus
            />
            <button
              onClick={handleCreateChain}
              className="px-2 py-1 text-xs bg-lumen-500 rounded hover:bg-lumen-600"
            >
              Add
            </button>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto space-y-1">
          {chains.map((chain) => (
            <button
              key={chain.id}
              onClick={() => setActiveChain(chain)}
              className={`w-full text-left p-2 rounded text-sm transition-colors ${
                activeChain?.id === chain.id
                  ? 'bg-lumen-500/20 text-lumen-400'
                  : 'hover:bg-gray-800 text-gray-400'
              }`}
            >
              <div className="font-medium truncate">{chain.name}</div>
              <div className="text-xs text-gray-600">{chain.node_count} nodes</div>
            </button>
          ))}
          
          {chains.length === 0 && (
            <p className="text-xs text-gray-600 text-center py-4">
              No chains yet. Create one to organize your captures.
            </p>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-12 border-b border-gray-800 flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold text-sm">
              {activeChain?.name || 'Select a chain'}
            </h1>
            <div className="flex gap-1">
              <button
                onClick={() => setView('documents')}
                className={`px-2 py-1 text-xs rounded ${
                  view === 'documents' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                Documents
              </button>
              <button
                onClick={() => setView('graph')}
                className={`px-2 py-1 text-xs rounded ${
                  view === 'graph' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                Graph
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            {nodes.length} nodes · {edges.length} connections
          </div>
        </header>

        <div className="flex-1 flex">
          {/* Capture Panel */}
          <div className="w-1/2 border-r border-gray-800 flex flex-col">
            <div className="p-3 border-b border-gray-800">
              <h2 className="text-xs font-medium text-gray-400">Capture</h2>
            </div>
            <div className="flex-1 p-3 flex flex-col">
              <textarea
                value={captureText}
                onChange={(e) => setCaptureText(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, handleCapture)}
                placeholder="Paste or type text to capture... (Ctrl+Enter to save)"
                className="flex-1 bg-gray-900 border border-gray-800 rounded-lg p-3 text-sm resize-none focus:outline-none focus:border-lumen-500 transition-colors"
              />
              <button
                onClick={handleCapture}
                disabled={captureLoading || !captureText.trim()}
                className="mt-3 py-2 bg-lumen-500 hover:bg-lumen-600 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {captureLoading ? 'Capturing...' : 'Capture'}
              </button>
            </div>

            {/* Documents or Graph View */}
            {view === 'documents' ? (
              <div className="border-t border-gray-800 p-3 max-h-64 overflow-y-auto">
                <div className="text-xs text-gray-500 mb-2">Recent Documents</div>
                {documents.slice(0, 5).map((doc) => (
                  <div key={doc.id} className="p-2 bg-gray-900 rounded mb-2 text-sm">
                    <div className="font-medium truncate">{doc.title}</div>
                    <div className="text-xs text-gray-500">{doc.chunk_count} chunks</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-t border-gray-800 p-3 max-h-64 overflow-y-auto">
                <div className="text-xs text-gray-500 mb-2">Knowledge Graph</div>
                {nodes.length === 0 ? (
                  <p className="text-xs text-gray-600 text-center py-4">
                    No nodes yet. Capture some text to see connections.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {nodes.slice(0, 10).map((node) => (
                      <div key={node.id} className="p-2 bg-gray-900 rounded text-xs">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${getIntentColor(node.intent)}`}>
                            {node.intent || 'reference'}
                          </span>
                          <span className="text-gray-500">
                            {node.entities.length > 0 && node.entities.slice(0, 3).join(', ')}
                          </span>
                        </div>
                        <div className="text-gray-400 line-clamp-2">{node.raw_summary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Chat Panel */}
          <div className="w-1/2 flex flex-col">
            <div className="p-3 border-b border-gray-800">
              <h2 className="text-xs font-medium text-gray-400">Chat</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 && (
                <div className="text-center text-gray-600 py-8">
                  <p className="text-sm">Ask questions about your captured content.</p>
                </div>
              )}
              
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg text-sm ${
                      msg.role === 'user'
                        ? 'bg-lumen-500 text-white'
                        : 'bg-gray-900 text-gray-300'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-gray-700 text-xs text-gray-400">
                        Sources: {msg.sources.map((s: any, j: number) => (
                          <span key={j} className="inline-block bg-gray-800 px-1.5 py-0.5 rounded mr-1">
                            {s.document_title || `Chunk ${j + 1}`}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-900 p-3 rounded-lg text-sm text-gray-400">
                    Thinking...
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-3 border-t border-gray-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleChat)}
                  placeholder="Ask a question..."
                  className="flex-1 px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-sm focus:outline-none focus:border-lumen-500 transition-colors"
                />
                <button
                  onClick={handleChat}
                  disabled={loading || !chatInput.trim()}
                  className="px-4 py-2 bg-lumen-500 hover:bg-lumen-600 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
