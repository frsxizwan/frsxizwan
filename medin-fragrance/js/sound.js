/* MÉDIN FRAGRANCE: sound. It stays off until a visitor presses the sound button, and their choice is remembered.
   The effects are made here, so there are no sound files to load and nothing to license.
   Background music is a file: put it in assets/sound/ and write its name at  music  in content.js, section 1. */
window.MedinSound = (() => {
  "use strict";
  const Context = window.AudioContext || window.webkitAudioContext, name = window.MEDIN.settings.music;
  const VOLUME = .22, GAP = .07;
  let on = false, ac = null, out = null, noise = null, song = null, songGain = null, stopping = 0, still = false, waiting = "", lastAt = -1;
  try { on = localStorage.getItem("medin-sound") === "on"; } catch { /* storage is optional */ }

  /* ---------- The effects ---------- */
  const tone = (at, pitch, gain, length) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = pitch; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + .003); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    o.connect(g).connect(out); o.start(at); o.stop(at + length + .02);
  };
  const air = (at, pitch, width, gain, attack, length) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = "bandpass"; f.frequency.value = pitch; f.Q.value = width;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    s.connect(f).connect(g).connect(out); s.start(at, Math.random() * .4); s.stop(at + length + .02);
  };
  const FX = {
    /* two bottles touching: a few high notes that don't quite agree, a little different each time */
    glass: (at, force) => {
      const pitch = 1850 * (1 + (Math.random() - .5) * .18);
      [[1, .07, .4], [2.32, .045, .28], [4.25, .022, .16], [6.1, .01, .09]].forEach(([k, gain, length]) => tone(at, pitch * k, gain * force, length));
      air(at, 5200, 1.2, .05 * force, .001, .03);
    },
    /* one press of the atomiser */
    spray: at => { air(at, 6200, .7, .13, .025, .34); air(at + .02, 9500, .9, .06, .04, .42); },
    /* the order went through */
    thanks: at => [784, 988, 1175, 1568].forEach((pitch, i) => { tone(at + i * .12, pitch, .07, 1.1); tone(at + i * .12, pitch * 2.01, .018, .5); })
  };

  /* ---------- Starting: browsers only allow sound after a tap or a key ---------- */
  const build = () => {
    ac = new Context(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ac.onstatechange = () => { if (ac.state === "running") began(); };
  };
  const wake = () => { if (!on || !Context) return; if (!ac) build(); if (ac.state === "running") began(); else ac.resume().catch(() => {}); };
  const began = () => { if (!on) return; const w = waiting; waiting = ""; if (w) play(w); music(); };
  const touched = () => { if (on && (!ac || ac.state !== "running" || waiting)) wake(); };
  ["pointerup", "touchend", "click", "keydown"].forEach(ev => addEventListener(ev, touched, { capture: true, passive: true }));

  /* wait: keep it for the first tap when the browser isn't allowed to make a sound yet */
  function play(what, { force = 1, wait = false } = {}) {
    if (!on || !Context || document.hidden) return;
    if (!ac || ac.state !== "running") { if (wait) waiting = what; return; }
    const at = ac.currentTime + .005; if (at - lastAt < GAP) return; lastAt = at;
    FX[what](at, Math.max(.35, Math.min(1, force)));
  }

  /* ---------- Music: quiet, looping, and silent while a film talks, in the admin, or when the page is hidden ---------- */
  const filmTalks = () => [...document.querySelectorAll("video")].some(v => !v.paused && !v.ended && !v.muted);
  function music() {
    if (!name) return;
    const want = on && !still && !document.hidden && !filmTalks();
    if (!want && !song) return;
    if (!song) {
      if (!ac || ac.state !== "running") return;
      song = new Audio(`assets/sound/${name}`); song.loop = true; song.volume = VOLUME;
      /* iPhones ignore the volume of a page's music, so it goes through the mixer; a double-clicked file on a computer can't do that */
      if (location.protocol !== "file:") { songGain = ac.createGain(); songGain.gain.value = 0; song.volume = 1; ac.createMediaElementSource(song).connect(songGain).connect(ac.destination); }
    }
    clearTimeout(stopping);
    const fade = (to, seconds) => { if (!songGain) return; const now = ac.currentTime, g = songGain.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + seconds); };
    if (want) { if (song.paused) song.play().catch(() => {}); fade(VOLUME, 1.4); }
    else if (document.hidden || !songGain) { fade(0, .01); song.pause(); }
    else { fade(0, .35); stopping = setTimeout(() => song.pause(), 400); }
  }
  ["play", "pause", "ended", "volumechange"].forEach(ev => document.addEventListener(ev, e => { if (e.target.tagName === "VIDEO") music(); }, true));
  document.addEventListener("visibilitychange", music);

  return {
    get on() { return on; }, possible: !!Context, play,
    /* called each time a page opens */
    page(view) { still = view === "admin"; if (!/^thanks-/.test(view)) waiting = ""; music(); },
    toggle() {
      on = !on; waiting = "";
      try { localStorage.setItem("medin-sound", on ? "on" : "off"); } catch { /* storage is optional */ }
      if (on) { waiting = "glass"; wake(); } else music();
      return on;
    }
  };
})();
