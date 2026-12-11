/* ARQOLUME Design Studio — the reference catalogue.
   Every entry in the Design Studio points at a real, third-party website or app that is worth learning from.
   This file holds, per study: the reference's name ("ref"), its public address ("url") and one line on the design
   characteristics ARQOLUME takes from it ("take"). The interactive preview beside it is an original ARQOLUME
   study in that direction, built with sample content: no code, images, text or logos are taken from the reference.
   ARQOLUME is not affiliated with any of these products; names and trademarks belong to their owners.
   Loads after previews-web.js and previews-apps.js, before previews-gallery.js. */
(function () {
  'use strict';
  var P = window.ArqPreviews; if (!P) return;
  var R = {
    /* ---- websites (name and address already on the study; the design note is added here) ---- */
    'opaline':         { take: 'Immersive studio site: one tactile 3D object that reacts to the pointer on a calm, paper-toned stage.' },
    'veloce':          { take: 'Luxury automotive presentation: a dark stage, dramatic sidelight and camera angles that sell the silhouette. (Study image: AI-generated concept car.)' },
    'foldware':        { take: 'Minimal product page: one hero object, generous white space and a finish selector that changes the product in place.' },
    'queue':           { take: 'Fast, dense product interface in graphite: issue lists and side panels instead of page loads.' },
    'type-spring':     { take: 'Motion-led typography: oversized letters with spring physics that answer the visitor\'s input.' },
    /* the kit's reference for this study (structured.money) no longer resolves, so a live editorial reference stands in */
    'folio-press':     { ref: 'Monocle', url: 'https://monocle.com', take: 'Magazine-led editorial tone: serif cover typography over still-life imagery, paced by issue.' },
    'practice-office': { take: 'Bright, bold studio catalogue with case-study covers you can filter by discipline.' },
    'halo-audio':      { take: 'Product theatre: a single metallic object in darkness that turns into its specification view.' },
    'cloudline':       { take: 'Atmospheric storytelling: a horizon that moves through bands of colour as the visitor explores.' },
    'aileron':         { take: 'Private-aviation luxury: an aircraft profile in open sky with its route traced across it.' },
    'quiet-query':     { take: 'Radical simplicity: one prompt at the centre of the page and nothing competing with it.' },
    'timbre-lab':      { take: 'A technical product made tangible: voice waveforms you can switch and play on a quiet control desk.' },
    'parts-cabinet':   { take: 'A component library shown as a fanned deck of interface cards you can pick up and inspect.' },
    'carbon-copy':     { take: 'Print-workshop editorial grid where one colour choice restyles the whole product set.' },
    'unit-works':      { take: 'Bold modular identity: blocks that snap into new arrangements as the page is used.' },
    'modular-ui':      { take: 'A monochrome component specimen sheet where every control on the page actually works.' },
    'bronze-field':    { take: 'Immersive agency masthead over flowing terrain that responds to light.' },
    'northmark':       { take: 'Calm wealth-brand storytelling: a mountain panorama, a serif headline and clear chapters.' },
    'minute-metrics':  { take: 'Minimal analytics: one headline number that unfolds into a restrained chart.' },
    'relay-mail':      { take: 'Premium email-client mood: an editorial inbox panel sliding over a rich gradient field.' },
    'dot-assembly':    { take: 'Oversized studio type over a luminous point mesh that re-forms on command.' },
    'sleeve-notes':    { take: 'Listening notes as an editorial reading spread, led by album imagery.' },
    'plinth-studio':   { take: 'A condensed wordmark over architectural photography, with one featured project at a time.' },
    'forma-goods':     { take: 'A warm product still with punchy labels and a finish selector.' },
    'token-room':      { take: 'Security made approachable: identity cards assembling around a softly lit lock.' },
    'mortise':         { take: 'Bespoke-craft luxury: close-up joinery photography and material choices.' },
    'trace-report':    { take: 'A single trend chart given generous space and one simple range switch.' },
    'chainlight':      { take: 'Luminous network tiles on black that open into the detail of a node.' },
    'rail-studio':     { take: 'Agency portfolio: layered project photography beside a narrow navigation rail.' },
    'abstract-review': { take: 'Research presented as a newspaper grid, with abstracts that expand across the page.' },
    'full-pitch':      { take: 'A full-width kinetic wordmark over tightly cropped campaign imagery.' },
    'careday':         { take: 'A calm care dashboard with an appointment you step through.' },
    'mirror-unit':     { take: 'A metallic sculpture mirrored in a dark floor that the visitor can orbit.' },
    'deux-mains':      { take: 'A handcrafted object in a generous margin, examined through a detail loupe.' },
    'paper-lane':      { take: 'Notebook paper layers and colour tabs used as the navigation.' },
    'metric-room':     { take: 'A compact metric explorer in a pale panel, switched with one toggle.' },
    'glyph-workshop':  { take: 'Experimental type running around the edge of a rotating object.' },
    'contact-press':   { take: 'A photographic contact sheet that opens into full-bleed editorial spreads.' },
    'continuum':       { take: 'Large contrasting headlines above a timeline whose milestones expand.' },
    'coreform':        { take: 'An abstract product core revealed through successive translucent layers.' },
    /* ---- apps ---- */
    'selvedge':     { ref: 'Zara', url: 'https://www.zara.com', take: 'Fashion retail app: editorial product photography, size selection and a bag that updates in place.' },
    'kiln':         { ref: 'Etsy', url: 'https://www.etsy.com', take: 'Marketplace for made objects: switching variants, visible stock and a reserve-style action.' },
    'basil-table':  { ref: 'Uber Eats', url: 'https://www.ubereats.com', take: 'Food ordering with a live order timeline from the kitchen to the door.' },
    'market-row':   { ref: 'Instacart', url: 'https://www.instacart.com', take: 'Grocery basket with item substitutions and a running total.' },
    'passage':      { ref: 'Booking.com', url: 'https://www.booking.com', take: 'City-stay booking: date and night selection with a price estimate that follows.' },
    'salt-house':   { ref: 'Airbnb', url: 'https://www.airbnb.com', take: 'Photo-led stays you move between and save to a shortlist.' },
    'rep-lab':      { ref: 'Apple Fitness+', url: 'https://www.apple.com/apple-fitness-plus/', take: 'Activity rings and bold workout statistics on black.' },
    'pace-notes':   { ref: 'Strava', url: 'https://www.strava.com', take: 'Training log: choose a day and see how the session is built.' },
    'tally':        { ref: 'Monzo', url: 'https://monzo.com', take: 'Friendly banking: spending by category with a week or month switch.' },
    'aurum':        { ref: 'Revolut', url: 'https://www.revolut.com', take: 'Card controls: freeze and unfreeze with an immediate visual state.' },
    'daywell':      { ref: 'Medisafe', url: 'https://www.medisafe.com', take: 'Care reminders ticked off against a daily progress ring.' },
    'housefile':    { ref: 'Zillow', url: 'https://www.zillow.com', take: 'Map-first property search with pin sheets and saved listings.' },
    'side-a':       { ref: 'Spotify', url: 'https://www.spotify.com', take: 'A now-playing screen where the artwork and playback controls lead.' },
    'field-school': { ref: 'Duolingo', url: 'https://www.duolingo.com', take: 'Bite-size practice cards with visible course progress.' },
    'via':          { ref: 'Uber', url: 'https://www.uber.com', take: 'Ride request: pickup choice, route preview and the fare before you confirm.' },
    'room-tone':    { ref: 'Google Home', url: 'https://home.google.com', take: 'Smart-home controls: a thermostat dial and lighting scenes.' },
    'exhale':       { ref: 'Calm', url: 'https://www.calm.com', take: 'A breathing session with a choice of length and a quiet timer.' },
    'balance-arc':  { ref: 'Wealthfront', url: 'https://www.wealthfront.com', take: 'A portfolio allocation ring you tap to inspect one holding.' },
    'marginalia':   { ref: 'Claude', url: 'https://claude.com', take: 'A conversational assistant with suggested prompts and a calm reading layout.' },
    'night-list':   { ref: 'DICE', url: 'https://dice.fm', take: 'Event tickets: choose the night and the quantity with a live total.' }
  };
  var missing = [];
  P.list.forEach(function (d) {
    var r = R[d.id];
    if (!r) { missing.push(d.id); return; }
    d.study = d.name;                      // the ARQOLUME study keeps its own working name
    if (r.ref) d.ref = r.ref;
    if (r.url) d.url = r.url;
    d.take = r.take;
    if (!d.ref || !/^https:\/\//.test(d.url || '') || !d.take) missing.push(d.id);
    else d.host = d.url.replace(/^https:\/\/(www\.)?/, '').replace(/\/.*$/, '');
  });
  P.refsMissing = missing;
  if (missing.length && window.console) console.error('Design Studio: no complete reference for ' + missing.join(', '));
})();
