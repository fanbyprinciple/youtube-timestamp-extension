// Function to get data from the YouTube page (with updated selectors)
function scrapeVideoDetails() {
  // Find the video player element (this is usually stable)
  const videoPlayer = document.querySelector('.html5-main-video');
  if (!videoPlayer) {
    console.error("Timestamp Copier Error: Could not find video player element.");
    return null;
  }

  // Find the title element using a primary and a fallback selector
  const titleElement = document.querySelector('#title h1 yt-formatted-string') || document.querySelector('h1.ytd-watch-metadata');
  if (!titleElement) {
    console.error("Timestamp Copier Error: Could not find title element.");
    return null;
  }

  // Find the author/channel element using a primary and a fallback selector
  const authorElement = document.querySelector('#owner-name a') || document.querySelector('#upload-info yt-formatted-string a');
  if (!authorElement) {
    console.error("Timestamp Copier Error: Could not find author element.");
    return null;
  }

  // Extract the text content from the found elements
  const title = titleElement.innerText;
  const author = authorElement.innerText;
  const url = window.location.href.split('&')[0]; // Get base URL without other params
  const currentTime = Math.floor(videoPlayer.currentTime); // Time in whole seconds

  return { title, author, url, currentTime };
}


// Main logic that runs when the popup opens (this part remains the same)
document.addEventListener('DOMContentLoaded', async () => {
  const messageElement = document.getElementById('message');

  // Query for the active tab in the current window
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Check if it's a YouTube video page
  if (tab && tab.url.includes("youtube.com/watch")) {
    try {
      // Execute our scraping function on the page
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: scrapeVideoDetails,
      });

      // The result from the executed script is in the first element of the results array
      const videoDetails = results[0].result;

      if (videoDetails) {
        // Format the timestamp (e.g., ?t=125s)
        const timestampUrl = `${videoDetails.url}&t=${videoDetails.currentTime}s`;
        
        // Create the text to be copied
        const textToCopy = `Title: ${videoDetails.title}\nAuthor: ${videoDetails.author}\nLink: ${timestampUrl}`;

        // Use the Clipboard API to copy the text
        await navigator.clipboard.writeText(textToCopy);
        
        // Update the popup message
        messageElement.innerText = '✅ Copied to clipboard!';
      } else {
        messageElement.innerText = 'Error: Could not find video details. YouTube might have updated its page.';
      }
    } catch (e) {
      console.error("Timestamp Copier Error:", e);
      messageElement.innerText = 'An error occurred. Check the console for details.';
    }
  } else {
    // If not a YouTube video page
    messageElement.innerText = 'This is not a YouTube video page.';
  }
});