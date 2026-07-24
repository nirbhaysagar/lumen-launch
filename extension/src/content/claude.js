// Claude Content Script
// Captures conversations from claude.ai

(function() {
  'use strict';

  const PLATFORM = 'Claude';
  let conversationId = null;
  let lastMessageCount = 0;
  let observer = null;

  // Wait for page to load
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setupObserver);
    } else {
      setupObserver();
    }
  }

  // Setup MutationObserver to watch for new messages
  function setupObserver() {
    const targetNode = document.querySelector('main') || document.body;
    
    observer = new MutationObserver((mutations) => {
      const messages = extractMessages();
      
      if (messages.length > 0 && messages.length !== lastMessageCount) {
        lastMessageCount = messages.length;
        
        if (!conversationId && messages.length > 0) {
          conversationId = generateId(messages[0].content.substring(0, 50));
        }
        
        chrome.runtime.sendMessage({
          type: 'CONVERSATION_UPDATE',
          data: {
            id: conversationId,
            platform: PLATFORM,
            messages: messages,
            url: window.location.href,
            title: document.title
          }
        });
      }
    });

    observer.observe(targetNode, {
      childList: true,
      subtree: true,
      characterData: true
    });

    // Initial extraction
    setTimeout(() => {
      const messages = extractMessages();
      if (messages.length > 0) {
        lastMessageCount = messages.length;
        conversationId = generateId(messages[0].content.substring(0, 50));
        
        chrome.runtime.sendMessage({
          type: 'CONVERSATION_UPDATE',
          data: {
            id: conversationId,
            platform: PLATFORM,
            messages: messages,
            url: window.location.href,
            title: document.title
          }
        });
      }
    }, 2000);
  }

  // Extract messages from Claude DOM
  function extractMessages() {
    const messages = [];
    
    // Claude uses data-testid attributes
    const humanMessages = document.querySelectorAll('[data-testid="human-turn"]');
    const assistantMessages = document.querySelectorAll('[data-testid="assistant-turn"]');
    
    // Extract human messages
    humanMessages.forEach(el => {
      const content = extractTextContent(el);
      if (content && content.trim()) {
        messages.push({
          role: 'user',
          content: content.trim()
        });
      }
    });
    
    // Extract assistant messages
    assistantMessages.forEach(el => {
      const content = extractTextContent(el);
      if (content && content.trim()) {
        messages.push({
          role: 'assistant',
          content: content.trim()
        });
      }
    });
    
    // Fallback: try looking for message containers
    if (messages.length === 0) {
      const containers = document.querySelectorAll('[class*="message"]');
      containers.forEach(container => {
        const content = extractTextContent(container);
        if (content && content.trim() && content.length > 10) {
          // Try to determine role from content or position
          const isUser = container.querySelector('[data-testid="human-turn"]') !== null;
          messages.push({
            role: isUser ? 'user' : 'assistant',
            content: content.trim()
          });
        }
      });
    }
    
    return messages;
  }

  // Extract text content from element
  function extractTextContent(element) {
    let text = '';
    
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: (node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const style = window.getComputedStyle(node);
            if (style.display === 'none' || style.visibility === 'hidden') {
              return NodeFilter.FILTER_REJECT;
            }
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let node;
    while (node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        const textContent = node.textContent.trim();
        if (textContent) {
          text += textContent + ' ';
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const tagName = node.tagName.toLowerCase();
        if (['div', 'p', 'br', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
          text += '\n';
        }
        if (tagName === 'pre' || tagName === 'code') {
          text += '\n```\n';
        }
      }
    }
    
    return text.replace(/\n{3,}/g, '\n\n').trim();
  }

  // Generate simple ID from content
  function generateId(content) {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'claude_' + Math.abs(hash).toString(36);
  }

  // Cleanup
  window.addEventListener('unload', () => {
    if (observer) {
      observer.disconnect();
    }
  });

  // Start
  init();
})();
