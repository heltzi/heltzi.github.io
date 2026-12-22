/*
 * YouTube click-to-load
 *
 * YouTube videos are shown as placeholders and loaded (from
 * youtube-nocookie.com) only when the visitor clicks to play, so that no data
 * goes to Google before that.
 *
 * This site sets no cookies. Visitor statistics (GoatCounter) are loaded
 * separately at the end of each page.
 */
(function () {
  'use strict';

  function initVideos() {
    var nodes = document.querySelectorAll('.yt-placeholder[data-video-id]');
    Array.prototype.forEach.call(nodes, function (node) {
      var id = node.getAttribute('data-video-id');
      var btn = node.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
        iframe.title = node.getAttribute('data-title') || 'YouTube video player';
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        node.innerHTML = '';
        node.appendChild(iframe);
        node.classList.add('yt-loaded');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVideos);
  } else {
    initVideos();
  }
})();
