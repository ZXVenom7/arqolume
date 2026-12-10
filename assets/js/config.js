/* ARQOLUME site settings — the only file you need to edit to go live.
 *
 * This is a static site, so everything here is PUBLIC (it is downloaded by every visitor).
 * Never put a password, private API key or SMTP credential in this file.
 * The form providers below are designed for static sites: their form IDs / access keys are
 * meant to be public, and the provider validates, filters spam and sends the email server-side.
 */
window.ARQ_CONFIG = {
  /* Production address, used in the footer only. Canonical URLs, sitemap.xml and robots.txt
     contain the same domain as plain text: update them together (see HANDOFF.md). */
  siteUrl: 'https://arqolume.com',

  contact: {
    /* STEP 1 — your public business email, for example 'hello@yourdomain.com'.
       Leave empty to hide it. When set, it appears in the footer, in "Have a question? Let's talk."
       and as the fallback button when the form can't send. It is public: use the address you want
       clients to write to, never a private one. */
    email: 'hello@arqolume.com'
  },

  /* Social profiles. Only links with a full https:// address are shown. */
  social: {
    instagram: 'https://www.instagram.com/arqolume/',
    linkedin: '',
    behance: '',
    fiverr: ''
  },

  enquiry: {
    /* STEP 2 — connect the enquiry form to a form service. The service receives the enquiry and emails it
       to the inbox you chose when you created the form there. Pick ONE:

       Netlify    → provider: 'netlify'   (the site is hosted on Netlify; nothing else to fill in here.
                    Netlify reads the form from index.html when the site is deployed. The inbox is set
                    in the Netlify dashboard: Forms → Form notifications. See HANDOFF.md, section 6.)
       Formspree  → provider: 'formspree', formId: 'abcdwxyz'
                    (the code at the end of your form's address, https://formspree.io/f/abcdwxyz;
                    or put that whole address in "endpoint" instead)
       Web3Forms  → provider: 'web3forms', endpoint: 'https://api.web3forms.com/submit',
                    accessKey: 'YOUR_ACCESS_KEY'   (their access key is designed to be public)
       Your own   → provider: 'custom', endpoint: 'https://…'   an HTTPS endpoint that accepts JSON
                    and replies { "ok": true } with a 2xx status on success.

       Each enquiry is sent as JSON with: name, email, company, service, budget, message, and, when the
       visitor chose a Design Studio reference or a workflow: selection_type, selection, selection_url,
       selection_category.

       Leave provider empty and the form shows an honest "not connected yet" message and sends nothing.
       After connecting, send one real test enquiry and check that it arrives (see HANDOFF.md, section 6). */
    provider: 'web3forms',
    formId: '',
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: 'ae7f9113-5aff-461a-8aa5-86ba9021a497',
    subject: 'New Project Enquiry — ARQOLUME'
  }
};
