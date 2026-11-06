# Admin guide

A short guide for the office team. No technical knowledge needed.

## Signing in

Go to **yourwebsite/admin** and sign in with your email and password. After 10 wrong attempts, sign-in is paused for 15 minutes. Forgot your password? Ask an Admin to set a new one under **Team**.

- **Admins** can do everything, including adding team members and permanently deleting messages.
- **Editors** can manage all content, photos and messages.

Change your own password under **My account**. You are signed out automatically after 8 hours.

## The golden rules

1. **Only publish verified facts.** No invented figures, quotes or promises. Check the [content review checklist](CONTENT_REVIEW.md) before publishing.
2. Anything shown with an orange dashed box, like `[Add verified content]`, is a placeholder. Replace it before launch.
3. Every photo needs a short **description** (for blind visitors and for Google).

## English and Kiswahili

Most fields have an **English** box and a **Kiswahili** box. English is required. If the Kiswahili box is empty, the Kiswahili site shows the English text, so nothing is ever blank.

## Drafts, publishing and scheduling

Every news post, event and project has a **Status**:

- **Draft**: saved but not visible on the website.
- **Published**: visible on the website.

To **schedule** something, set the status to Published and choose a future **Publish date and time** (Kenya time). It appears automatically at that time, and the list shows it as *Scheduled*.

**Preview**: click *Preview* on the right of the edit screen to see the saved version exactly as visitors will, including drafts. A yellow bar at the top shows you are in preview mode; click *Exit preview* when done. Only signed-in staff can see drafts.

## Static content (before the switch to the database)

While the website runs with `CONTENT_SOURCE=static`, **His work, Agenda, Contacts (site settings), Blog and Gallery** are shown from files shipped with the website, not from the admin. The admin shows an amber notice on those sections. You can still prepare content there: it is saved, and appears on the website as soon as the developer switches to `CONTENT_SOURCE=database` (see [API.md](API.md)).

## Common tasks

### Post to the blog
Blog posts → **Add news post** → write a title, a short summary (shown on WhatsApp/X/Facebook when shared), choose a cover image, write the article → choose a category → choose the **Office** it belongs to (it then also appears on that office's page) → tick *Show on home page* if it should appear there → Status *Published* → **Save**.

### Add an event
Events → **Add event** → title, date and time (Kenya time), venue and town, and optionally a map link (Google Maps → Share → Copy link) → choose *Mombasa* or *UDA nationwide* → choose the **Office** → Status *Published* → **Save**. Visitors can add it to their phone calendar from the event page.

**Event photos:** after the event, open it again and add pictures under **Event photos**. They appear as a gallery on that event's own page.

### Upload photos
Media library → choose photos (you can select several) → add a description → **Upload**. Photos are made smaller and faster automatically. Then edit each photo's description (and Kiswahili description) if needed. Only upload photos the office has the right to use.

To use a photo, click **Choose image** on any edit screen.

### Edit the home page and its slides
Pages → **Home page**: the hero slides, the about section, the key numbers (verified figures only), and the featured YouTube video link.

**Hero slides** play in the order listed, about every 5.5 seconds and start again from the first after the last. Keep the order: current offices first, then former offices, with the 2027 slide last. For each slide:
- **Image**: a **cut-out** portrait (transparent background, PNG or WebP) looks best.
- **Office**: the page the *Learn More* button opens (an office, the Agenda, or About).
- **Role**: not shown on the slide; screen readers use it to name the slide.
- **Quote / statement**: wrap key words in asterisks (`*word*`) to highlight them in green, e.g. `not a *moment*`. Tick *This is a direct quote* **only** for words he is reported to have said, and fill in the **Source** (where and when; kept for your records, not shown). Otherwise write a plain factual statement.
- **Year**: shown as the large striped number, **on the last slide only** (2027).

### Offices (his pages: Secretary General, EALA, Senator, Human Rights)
Offices → open one, or **Add office** for a new role. Each office gets its own menu item and page: title, organisation, period, *Current* or *Former*, header photo, a photo shown beside his work, introduction, his work, **Impact** (each with a short title and details; verified facts only), an optional quote (its source is kept for your records and not shown), and optional agenda points. Blog posts, events, projects and gallery photos tagged with that office appear on its page automatically. Current offices are listed first in the menu.

### Highlighting key words
In quotes, Impact titles, slide quotes and many headings, put asterisks around the words to highlight, for example `not a *moment*`. They appear with an amber marker. The asterisks never show on the site or in search results.

### Page header photos
Pages → **Site settings & contacts** has a header photo for Agenda, Blog, Gallery, Events, Projects and Contact. Office pages use the photo set on each office. Wide landscape photos work best: the photo sits on the right and fades into the dark panel.

### Contact details, social links, WhatsApp, PDFs
Pages → **Site settings & contacts**. The floating WhatsApp button appears once the WhatsApp number is filled in (format: 2547XXXXXXXX). To offer PDFs (profile, manifesto, press kit), first upload them under **Documents (PDF)**, then choose them here.

### Agenda pillars, track record, projects, gallery, “In the media”
Each has its own section in the menu, and they all work the same way: Add → fill in → Save. Use the **Order** number to control the order (lower numbers first).

## Filling in or replacing the starter content

When the site first starts, it loads starter content built from verified public sources (see [CONTENT_SOURCES.md](CONTENT_SOURCES.md)). Sections with nothing in them (events, projects, values, personal story, featured video, map, social links) **stay hidden until you add something**, so visitors never see empty boxes.

- **To change anything**, open it in the admin and edit it. The website updates as soon as you click Save.
- **To remove an item** (a news post, timeline entry, gallery photo…), open it and click **Delete** at the bottom.
- **To add content**, use the steps in *Common tasks* above. Start with **Site settings & contacts**, then **Media library** (photos), **Events** and **News**.
- **Orange dashed boxes** like `[Add …]` only remain in the Legal pages, where the lawyer must fill in the office details.

## Messages from the Contact form

**Messages** shows everything sent through *Contact Us*, newest first. New messages are marked *New*, and the office also gets an email for each one.

- Open a message to read it. Reply by clicking the email address, then set the status to *Replied*. You can add internal notes.
- **Export all (CSV)** or **Export media inquiries** downloads a spreadsheet.
- **Privacy:** messages contain personal data. Don't share them outside the office. If someone asks for their data to be deleted, an Admin opens the message and clicks **Delete permanently**.

## Team (Admins only)

Team → fill in name, email, role and a **temporary password** → Add member. Share the password privately and ask them to change it under *My account*. You can change roles, reset passwords or remove accounts here. There must always be at least one Admin.

## Help

If something looks wrong, take a screenshot and send it to the web developer, along with the page address and what you clicked.
