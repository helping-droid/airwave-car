(function (global) {
  'use strict';
  var loading;
  function api() {
    if (global.YT && global.YT.Player) return Promise.resolve(global.YT);
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var timer = setTimeout(function () { loading = null; reject(new Error('YouTube controls could not load. Use the video controls or retry.')); }, 20000);
      var previous = global.onYouTubeIframeAPIReady;
      global.onYouTubeIframeAPIReady = function () {
        clearTimeout(timer); if (previous) try { previous(); } catch (ignored) {} resolve(global.YT);
      };
      var script = document.createElement('script'); script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = function () { clearTimeout(timer); loading = null; reject(new Error('Could not reach YouTube. Check your connection.')); };
      document.head.appendChild(script);
    });
    return loading;
  }
  function valid(p) {
    return p && ((p.kind === 'ytvideo' && /^[A-Za-z0-9_-]{11}$/.test(p.ref)) ||
      (p.kind === 'ytlist' && /^[A-Za-z0-9_-]{10,100}$/.test(p.ref)));
  }
  function stored() { try { var p = JSON.parse(sessionStorage.getItem('aw_youtube_session')); return valid(p) ? p : null; } catch (ignored) { return null; } }
  global.AirwaveYouTube = {
    last: stored,
    open: function (host, data, notify, remembered) {
      var closed = false, player, ready = false, timer, lastTime = 0;
      var spec = {kind:data.kind, ref:data.ref, title:String(data.title || 'YouTube').slice(0,300), live:!!data.live};
      if (!valid(spec)) { notify('This YouTube link is invalid.'); return {close:function(){}}; }
      var resume = remembered && !spec.live && Number.isFinite(remembered.position) ? Math.max(0, remembered.position) : 0;
      host.style.display = 'block';
      var frame = document.createElement('iframe'); frame.id = 'youtubeFrame'; frame.title = spec.title;
      frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      var base = spec.kind === 'ytlist' ? 'videoseries?list=' + encodeURIComponent(spec.ref) + '&' : spec.ref + '?';
      frame.src = 'https://www.youtube.com/embed/' + base + 'enablejsapi=1&playsinline=1&controls=1&autoplay=1&origin=' + encodeURIComponent(location.origin);
      frame.style.display = 'block'; host.appendChild(frame);
      function save() {
        if (!ready || closed) return;
        try {
          var position = player.getCurrentTime(); if (!Number.isFinite(position)) return;
          var row = {kind:spec.kind,ref:spec.ref,title:spec.title,live:spec.live,position:position};
          if (spec.kind === 'ytlist' && player.getPlaylistIndex) row.index = player.getPlaylistIndex();
          sessionStorage.setItem('aw_youtube_session', JSON.stringify(row)); lastTime = position;
        } catch (ignored) {}
      }
      api().then(function (YT) {
        if (closed) return;
        player = new YT.Player(frame, {events:{
          onReady:function () {
            if (closed) return; ready = true;
            if (spec.kind === 'ytlist' && remembered && Number.isInteger(remembered.index)) player.playVideoAt(Math.max(0,remembered.index));
            if (resume > 0 && !spec.live) player.seekTo(resume, true);
            player.playVideo();
            timer = setInterval(save, 5000); notify('');
          },
          onStateChange:function (event) { if (event.data === 1 || event.data === 2) save(); },
          onAutoplayBlocked:function () { notify('Tap Play to start YouTube.'); },
          onError:function (event) {
            notify(event.data === 101 || event.data === 150 ? 'The owner does not allow embedding. Open this video on YouTube.' :
              event.data === 153 ? 'YouTube could not identify this page. Open the hosted Airwave Car website or use Open YouTube.' : 'YouTube could not play this video (' + event.data + '). Try Open YouTube.');
          }
        }});
      }).catch(function (e) { if (!closed) notify(e.message); });
      function command(action, value) {
        if (closed || !ready) { notify('YouTube is loading. You can also use its own player controls.'); return; }
        try {
          if (action === 'toggle') { if (player.getPlayerState() === 1) player.pauseVideo(); else player.playVideo(); }
          if (action === 'seek' && !spec.live) player.seekTo(Math.max(0,player.getCurrentTime()+value),true);
          if (action === 'next' && spec.kind === 'ytlist') player.nextVideo();
          if (action === 'previous' && spec.kind === 'ytlist') player.previousVideo();
          if (action === 'volume' && Number.isFinite(value)) { player.unMute(); player.setVolume(Math.max(0,Math.min(100,value))); }
          save();
        } catch (ignored) { notify('Use the YouTube player controls for this video.'); }
      }
      // Save when hidden; returning never overrides a pause or driving restriction.
      function hidden() { save(); }
      document.addEventListener('visibilitychange', hidden); global.addEventListener('pagehide', hidden);
      return {command:command, close:function () {
        save(); closed = true; clearInterval(timer);
        document.removeEventListener('visibilitychange',hidden); global.removeEventListener('pagehide',hidden);
        try { if (player) player.destroy(); } catch (ignored) {}
        host.textContent = ''; host.style.display = 'none';
      }};
    }
  };
})(window);
