// Side Panel Script
// Handles UI updates and communication with background service worker

const API_KEY_STORAGE = 'lumen_groq_api_key';
const METRICS_KEY = 'lumen_metrics';

// DOM Elements
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const captureCard = document.getElementById('captureCard');
const captureContent = document.getElementById('captureContent');
const messageCount = document.getElementById('messageCount');
const platform = document.getElementById('platform');
const captureTime = document.getElementById('captureTime');
const summaryCard = document.getElementById('summaryCard');
const summaryContent = document.getElementById('summaryContent');
const loadingCard = document.getElementById('loadingCard');
const actions = document.getElementById('actions');
const saveBtn = document.getElementById('saveBtn');
const ignoreBtn = document.getElementById('ignoreBtn');
const emptyState = document.getElementById('emptyState');
const savedList = document.getElementById('savedList');
const savedCount = document.getElementById('savedCount');
const apiKeyModal = document.getElementById('apiKeyModal');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiKeySaveBtn = document.getElementById('apiKeySaveBtn');
const apiKeyCancelBtn = document.getElementById('apiKeyCancelBtn');
const npsModal = document.getElementById('npsModal');
const npsSubmitBtn = document.getElementById('npsSubmitBtn');
const npsCancelBtn = document.getElementById('npsCancelBtn');
const npsScore = document.getElementById('npsScore');

let currentConversation = null;
let currentSummary = null;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadSavedItems();
  setupEventListeners();
  await checkApiKey();
  await trackSession();
});

// Check if API key is set
async function checkApiKey() {
  const result = await chrome.storage.local.get(API_KEY_STORAGE);
  if (!result[API_KEY_STORAGE]) {
    showApiKeyModal();
  }
}

// Show API key modal
function showApiKeyModal() {
  apiKeyModal.style.display = 'flex';
  apiKeyInput.focus();
}

// Hide API key modal
function hideApiKeyModal() {
  apiKeyModal.style.display = 'none';
  apiKeyInput.value = '';
}

// Save API key from modal
async function saveApiKey() {
  const key = apiKeyInput.value.trim();
  if (!key) return;
  
  await chrome.storage.local.set({ [API_KEY_STORAGE]: key });
  hideApiKeyModal();
}

// Track session activity
async function trackSession() {
  const result = await chrome.storage.local.get(METRICS_KEY);
  const metrics = result[METRICS_KEY] || {};
  metrics.sessions = (metrics.sessions || 0) + 1;
  metrics.lastActive = new Date().toISOString();
  await chrome.storage.local.set({ [METRICS_KEY]: metrics });
}

// Track save action
async function trackSave() {
  const result = await chrome.storage.local.get(METRICS_KEY);
  const metrics = result[METRICS_KEY] || {};
  metrics.saves = (metrics.saves || 0) + 1;
  metrics.lastActive = new Date().toISOString();
  await chrome.storage.local.set({ [METRICS_KEY]: metrics });
}

// Setup event listeners
function setupEventListeners() {
  saveBtn.addEventListener('click', saveConversation);
  ignoreBtn.addEventListener('click', ignoreConversation);
  
  // API key modal
  apiKeySaveBtn.addEventListener('click', saveApiKey);
  apiKeyCancelBtn.addEventListener('click', hideApiKeyModal);
  apiKeyInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveApiKey();
    if (e.key === 'Escape') hideApiKeyModal();
  });
  
  // NPS modal
  npsSubmitBtn.addEventListener('click', submitNPS);
  npsCancelBtn.addEventListener('click', hideNPSModal);
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CONVERSATION_UPDATE') {
    updateCaptureCard(message.data);
  } else if (message.type === 'SUMMARY_READY') {
    showSummary(message.data);
  } else if (message.type === 'SUMMARY_LOADING') {
    showLoading();
  } else if (message.type === 'CAPTURE_STATUS') {
    updateStatus(message.data.active);
  }
});

// Update the capture card with conversation data
function updateCaptureCard(data) {
  currentConversation = data;
  
  emptyState.style.display = 'none';
  captureCard.style.display = 'block';
  actions.style.display = 'flex';
  
  // Update platform
  platform.textContent = data.platform || 'Unknown';
  
  // Update message count
  const count = data.messages ? data.messages.length : 0;
  messageCount.textContent = `${count} message${count !== 1 ? 's' : ''}`;
  
  // Update content preview
  const preview = data.messages
    ? data.messages.slice(-3).map(m => `${m.role}: ${m.content}`).join('\n\n')
    : '';
  captureContent.textContent = preview || 'No messages captured yet.';
  
  // Update time
  captureTime.textContent = 'Just now';
  
  // Trigger summary if we have enough messages
  if (count >= 4) {
    generateSummary(data);
  }
}

// Generate summary using Groq API
async function generateSummary(conversation) {
  showLoading();
  
  const result = await chrome.storage.local.get(API_KEY_STORAGE);
  const apiKey = result[API_KEY_STORAGE];
  
  if (!apiKey) {
    summaryContent.textContent = 'Please set your Groq API key to enable summaries.';
    summaryCard.style.display = 'block';
    loadingCard.style.display = 'none';
    return;
  }
  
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
    
    chrome.runtime.sendMessage({
      type: 'SUMMARY_GENERATED',
      data: {
        conversationId: conversation.id,
        summary: summary
      }
    });
    
  } catch (error) {
    console.error('Summary generation failed:', error);
    summaryContent.textContent = 'Failed to generate summary. Please check your API key.';
    summaryCard.style.display = 'block';
    loadingCard.style.display = 'none';
  }
}

// Show summary
function showSummary(data) {
  currentSummary = data.summary;
  summaryContent.textContent = data.summary;
  summaryCard.style.display = 'block';
  loadingCard.style.display = 'none';
}

// Show loading state
function showLoading() {
  loadingCard.style.display = 'block';
  summaryCard.style.display = 'none';
}

// Update capture status
function updateStatus(active) {
  if (active) {
    statusDot.classList.remove('inactive');
    statusText.textContent = 'Watching';
  } else {
    statusDot.classList.add('inactive');
    statusText.textContent = 'Inactive';
  }
}

// Save conversation
async function saveConversation() {
  if (!currentConversation) return;
  
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';
  
  const savedItem = {
    id: currentConversation.id || Date.now().toString(),
    platform: currentConversation.platform,
    summary: currentSummary || 'No summary',
    messages: currentConversation.messages,
    preview: currentConversation.messages
      ? currentConversation.messages.slice(-2).map(m => m.content).join(' ')
      : '',
    timestamp: new Date().toISOString(),
    messageCount: currentConversation.messages ? currentConversation.messages.length : 0
  };
  
  // Save to storage
  const result = await chrome.storage.local.get('lumen_captures');
  const captures = result.lumen_captures || [];
  captures.unshift(savedItem);
  
  // Keep only last 50 captures
  if (captures.length > 50) {
    captures.pop();
  }
  
  await chrome.storage.local.set({ lumen_captures: captures });
  
  // Track save metric
  await trackSave();
  
  // Reset UI
  resetUI();
  await loadSavedItems();
  
  // Notify background
  chrome.runtime.sendMessage({
    type: 'CONVERSATION_SAVED',
    data: savedItem
  });
}

// Ignore conversation
function ignoreConversation() {
  resetUI();
}

// Reset UI to initial state
function resetUI() {
  currentConversation = null;
  currentSummary = null;
  
  captureCard.style.display = 'none';
  summaryCard.style.display = 'none';
  loadingCard.style.display = 'none';
  actions.style.display = 'none';
  emptyState.style.display = 'block';
}

// Load saved items
async function loadSavedItems() {
  const result = await chrome.storage.local.get('lumen_captures');
  const captures = result.lumen_captures || [];
  
  savedCount.textContent = `${captures.length} saved`;
  
  if (captures.length === 0) {
    savedList.innerHTML = '';
    return;
  }
  
  savedList.innerHTML = captures.slice(0, 10).map(item => `
    <div class="saved-item" data-id="${item.id}">
      <div class="saved-item-header">
        <span class="saved-item-title">${escapeHtml(item.platform)} — ${item.messageCount} messages</span>
        <button class="saved-item-delete" data-id="${item.id}" title="Delete">✕</button>
      </div>
      <div class="saved-item-preview">${escapeHtml(item.summary)}</div>
      <div class="saved-item-meta">
        <span>${formatTime(item.timestamp)}</span>
      </div>
    </div>
  `).join('');
  
  // Add delete handlers
  document.querySelectorAll('.saved-item-delete').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      await deleteCapture(id);
    });
  });
}

// Delete a capture
async function deleteCapture(id) {
  const result = await chrome.storage.local.get('lumen_captures');
  let captures = result.lumen_captures || [];
  captures = captures.filter(item => item.id !== id);
  await chrome.storage.local.set({ lumen_captures: captures });
  await loadSavedItems();
}

// Show NPS modal
function showNPSModal() {
  npsModal.style.display = 'flex';
}

// Hide NPS modal
function hideNPSModal() {
  npsModal.style.display = 'none';
  npsScore.value = '';
}

// Submit NPS score
async function submitNPS() {
  const score = parseInt(npsScore.value);
  if (isNaN(score) || score < 0 || score > 10) return;
  
  const result = await chrome.storage.local.get(METRICS_KEY);
  const metrics = result[METRICS_KEY] || {};
  metrics.nps = score;
  metrics.npsDate = new Date().toISOString();
  await chrome.storage.local.set({ [METRICS_KEY]: metrics });
  
  hideNPSModal();
}

// Utility functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return date.toLocaleDateString();
}
