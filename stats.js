// Website visit counts, through PostHog's EU region (the same project as the app).
// Cookieless by construction: the library keeps its state in memory only, so it
// writes no cookie and nothing to the visitor's storage, and every page load is a
// new anonymous visit. No profiles, no autocapture, no session replay, no IP
// location (and "Discard client IP data" is on in the project). Addresses are sent
// without their query string, except a ?ref= or utm_ tag, so a link that carries a
// token can never leak one. A browser asking not to be tracked (Do Not Track or
// Global Privacy Control) loads nothing at all. What is sent is described in
// privacy.html#website; change both together.
(function () {
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  var KEY = "phc_tfyy9bHi68p98kY5VXhSutZJxKxpsMvh9Hdv2wjoYKT9";
  var KEEP = /^(ref|utm_[a-z]+)$/;
  function clean(v) {
    if (typeof v !== "string" || !/^https?:\/\//.test(v)) return v;
    try {
      var u = new URL(v), q = new URLSearchParams();
      u.searchParams.forEach(function (val, k) { if (KEEP.test(k)) q.set(k, val.slice(0, 40)); });
      u.search = q.toString(); u.hash = "";
      return u.toString();
    } catch (e) { return null; }
  }
  // PostHog's slim build, kept on this site as ph.js: half the size of the full one
  // and no script from another server. How to rebuild it is in README.md.
  var s = document.createElement("script");
  s.async = true;
  s.src = new URL("ph.js", document.currentScript.src).href;
  s.onload = start;
  document.head.appendChild(s);

  function start() {
    if (!window.posthog) return;
    posthog.init(KEY, {
      api_host: "https://eu.i.posthog.com",
      persistence: "memory",
      person_profiles: "never",
      autocapture: false,
      capture_pageview: true,
      capture_pageleave: true,
      capture_dead_clicks: false,
      capture_heatmaps: false,
      capture_performance: false,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_feature_flags: true,
      disable_external_dependency_loading: true,
      before_send: function (ev) {
        var p = ev && ev.properties;
        if (p) for (var k in p) if (typeof p[k] === "string") p[k] = clean(p[k]);
        var s = ev && ev.$set_once;
        if (s) for (var j in s) if (typeof s[j] === "string") s[j] = clean(s[j]);
        return ev;
      }
    });
    posthog.register({ $geoip_disable: true, site: location.host });
  }
})();
