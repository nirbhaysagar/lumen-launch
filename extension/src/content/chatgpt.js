// ChatGPT Content Script
// Captures conversations from chatgpt.com

(function() {
  'use strict';

  const PLATFORM = 'ChatGPT';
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
    // Find the conversation container
    const targetNode = document.querySelector('main') || document.body;
    
    observer = new MutationObserver((mutations) => {
      const messages = extractMessages();
      
      if (messages.length > 0 && messages.length !== lastMessageCount) {
        lastMessageCount = messages.length;
        
        // Generate conversation ID from first message
        if (!conversationId && messages.length > 0) {
          conversationId = generateId(messages[0].content.substring(0, 50));
        }
        
        // Send update to background/side panel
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

  // Extract messages from ChatGPT DOM
  function extractMessages() {
    const messages = [];
    
    // ChatGPT uses data-message-author-role attribute
    const messageElements = document.querySelectorAll('[data-message-author-role]');
    
    messageElements.forEach(el => {
      const role = el.getAttribute('data-message-author-role');
      const content = extractTextContent(el);
      
      if (content && content.trim()) {
        messages.push({
          role: role === 'user' ? 'user' : 'assistant',
          content: content.trim()
        });
      }
    });
    
    // Fallback: try article elements
    if (messages.length === 0) {
      const articles = document.querySelectorAll('article');
      articles.forEach((article, index) => {
        const content = extractTextContent(article);
        if (content && content.trim()) {
          messages.push({
            role: index % 2 === 0 ? 'user' : 'assistant',
            content: content.trim()
          });
        }
      });
    }
    
    return messages;
  }

  // Extract text content from element, preserving structure
  function extractTextContent(element) {
    let text = '';
    
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: (node) => {
          // Skip hidden elements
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
        // Add newlines for block elements
        const tagName = node.tagName.toLowerCase();
        if (['div', 'p', 'br', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
          text += '\n';
        }
        // Add extra newlines for code blocks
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
    return 'chatgpt_' + Math.abs(hash).toString(36);
  }

  // Cleanup on page unload
  window.addEventListener('unload', () => {
    if (observer) {
      observer.disconnect();
    }
  });

  // Start
  init();
})();
