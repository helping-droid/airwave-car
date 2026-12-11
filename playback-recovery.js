(function (global) {
  'use strict';
  // Normal media lifecycle recovery only. No vehicle state, gear emulation or firmware workaround.
  global.AirwavePlaybackRecovery = function (media, options) {
    options = options || {};
    var doc = global.document, wanted = !media.paused, stopped = false, pending = false;
    function playing() { wanted = true; pending = false; }
    function paused() { if (!doc.hidden && !pending) wanted = false; }
    function resume(reconnect) {
      if (stopped || doc.hidden || !wanted || pending) return;
      if (reconnect && options.reconnect) options.reconnect();
      if (!media.paused && !media.ended) return;
      pending = true;
      try {
        var result = media.play();
        Promise.resolve(result).then(function () { pending = false; }, function () {
          pending = false;
          if (!stopped && options.blocked) options.blocked();
        });
      } catch (error) { pending = false; if (options.blocked) options.blocked(); }
    }
    function visibility() { if (doc.hidden) { if (!media.paused) wanted = true; } else resume(false); }
    function online() { resume(true); }
    function shown() { resume(false); }
    media.addEventListener('playing', playing);media.addEventListener('pause', paused);
    doc.addEventListener('visibilitychange', visibility);
    global.addEventListener('online', online);global.addEventListener('pageshow', shown);
    return {close: function () {
      stopped = true;wanted = false;
      media.removeEventListener('playing', playing);media.removeEventListener('pause', paused);
      doc.removeEventListener('visibilitychange', visibility);
      global.removeEventListener('online', online);global.removeEventListener('pageshow', shown);
    }};
  };
})(window);
