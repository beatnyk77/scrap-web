console.log('Background worker started');

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    console.log('Message received in background:', message);

    if (message.type === 'PING') {
        sendResponse({ type: 'PONG' });
    }

    return true;
});
