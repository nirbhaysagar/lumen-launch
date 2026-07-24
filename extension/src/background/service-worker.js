// Background Service Worker
// Handles communication between content scripts and side panel

const API_KEY_STORAGE = 'lumen_groq_api_key';
const METRICS_KEY = 'lumen_metrics';

// Track active tabs with conversations
const activeConversations = new Map();

// Initialize metrics on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    const metrics = {
      installDate: new Date().toISOString(),
      installCount: 1,
      saves: 0,
      lastActive: new Date().toISOString(),
      sessions: 1
    };
    await chrome.storage.local.set({ [METRICS_KEY]: metrics });
    console.log('Lumen installed, metrics initialized.');
  } else if (details.reason === 'update') {
    // Update last active on extension update
    const result = await chrome.storage.local.get(METRICS_KEY);
    const metrics = result[METRICS_KEY] || {};
    metrics.lastActive = new Date().toISOString();
    await chrome.storage.local.set({ [METRICS_KEY]: metrics });
  }
});

// Track session activity
chrome.runtime.onStartup.addListener(async () => {
  const result = await chrome.storage.local.get(METRICS_KEY);
  const metrics = result[METRICS_KEY] || {};
  metrics.sessions = (metrics.sessions || 0) + 1;
  metrics.lastActive = new Date().toISOString();
  await chrome.storage.local.set({ [METRICS_KEY]: metrics });
});

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ windowId: tab.windowId });
});

// Set side panel to open on extension icon click for all tabs
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
  .catch(err => console.log('Panel behavior not supported:', err));

// Listen for messages from content scripts and side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'CONVERSATION_UPDATE':
      handleConversationUpdate(message.data, sender);
      break;
    
    case 'SUMMARY_GENERATED':
      handleSummaryGenerated(message.data);
      break;
    
    case 'CONVERSATION_SAVED':
      handleConversationSaved(message.data);
      break;
    
    case 'GET_API_KEY':
      getApiKey().then(key => sendResponse({ key }));
      return true; // Keep message channel open
    
    case 'SET_API_KEY':
      chrome.storage.local.set({ [API_KEY_STORAGE]: message.key })
        .then(() => sendResponse({ success: true }));
      return true;
  }
});

// Handle conversation update from content scripts
function handleConversationUpdate(data, sender) {
  // Store in memory
  activeConversations.set(data.id, {
    ...data,
    lastUpdate: Date.now(),
    tabId: sender.tab?.id
  });
  
  // Forward to side panel
  chrome.runtime.sendMessage({
    type: 'CONVERSATION_UPDATE',
    data: data
  }).catch(() => {
    // Side panel not open, ignore
  });
  
  // Auto-summarize if we have enough messages
  if (data.messages && data.messages.length >= 4) {
    autoSummarize(data);
  }
}

// Auto-summarize conversation
async function autoSummarize(conversation) {
  const apiKey = await getApiKey();
  if (!apiKey) return;
  
  // Notify side panel that summary is loading
  chrome.runtime.sendMessage({
    type: 'SUMMARY_LOADING'
  }).catch(() => {});
  
  try {
    const messages = conversation.messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content
    }));
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a summarization assistant. Create a concise 3-sentence summary of the conversation. Focus on: 1) The main topic, 2) Key decisions or conclusions, 3) Any action items or next steps. Be factual and concise.'
          },
          ...messages
        ],
        max_tokens: 200,
        temperature: 0.3
      })
    });
    
    if (!response.ok) {
      throw new Error('API request failed');
    }
    
    const data = await response.json();
    const summary = data.choices[0].message.content;
    
    // Send summary to side panel
    chrome.runtime.sendMessage({
      type: 'SUMMARY_READY',
      data: {
        conversationId: conversation.id,
        summary: summary
      }
    }).catch(() => {});
    
  } catch (error) {
    console.error('Auto-summarize failed:', error);
  }
}

// Handle summary generated
function handleSummaryGenerated(data) {
  // Store summary with conversation
  const conversation = activeConversations.get(data.conversationId);
  if (conversation) {
    conversation.summary = data.summary;
  }
}

// Handle conversation saved
async function handleConversationSaved(data) {
  // Remove from active conversations
  activeConversations.delete(data.id);
  
  // Increment save count in metrics
  const result = await chrome.storage.local.get(METRICS_KEY);
  const metrics = result[METRICS_KEY] || {};
  metrics.saves = (metrics.saves || 0) + 1;
  metrics.lastActive = new Date().toISOString();
  await chrome.storage.local.set({ [METRICS_KEY]: metrics });
  
  console.log(`Conversation saved. Total saves: ${metrics.saves}`);
}

// Get API key from storage
async function getApiKey() {
  const result = await chrome.storage.local.get(API_KEY_STORAGE);
  return result[API_KEY_STORAGE] || null;
}

// Cleanup old conversations (older than 1 hour)
setInterval(() => {
  const now = Date.now();
  for (const [id, conversation] of activeConversations) {
    if (now - conversation.lastUpdate > 3600000) {
      activeConversations.delete(id);
    }
  }
}, 300000); // Check every 5 minutes

// Handle tab close - cleanup
chrome.tabs.onRemoved.addListener((tabId) => {
  for (const [id, conversation] of activeConversations) {
    if (conversation.tabId === tabId) {
      activeConversations.delete(id);
    }
  }
});

// Handle navigation - reset conversation tracking
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    for (const [id, conversation] of activeConversations) {
      if (conversation.tabId === tabId) {
        activeConversations.delete(id);
      }
    }
  }
});

console.log('Lumen background service worker loaded.');
