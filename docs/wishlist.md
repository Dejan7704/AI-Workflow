# Wishlist

## Meta
- Product/context: Personal web app to plan, track and complete the move of ~100 private services and subscriptions from a work phone number and work email to a private phone number and private email, ahead of leaving the current employer.
- Deadline: All services moved before **2026-12-31**. A first usable version is needed within days, so migration work can start early.
- Last updated: 2026-12-07
- Participants (roles, not PII): Owner / sole user (requester); AI assistant (facilitator)

## Wishes

### W-001 — Service inventory
- **User voice:** I want one list of all my services and subscriptions, so I know what has to be moved.
- **Outcome:** Each service is listed with its name, category, username, what it is tied to (work phone, work email or both) and a link to its account settings.
- **Priority:** Must
- **Notes:** Populated mainly by W-002. Manual add and edit is still needed for services missing from the address book.

### W-002 — Import from phone address book
- **User voice:** All my services are stored in my phone's address book (service name, username and password per contact). I want to export them and use that as the starting point.
- **Outcome:** The user imports a contacts export, and the app creates one inventory entry per service with its name and username. **Passwords are stripped during import** and never stored, sent or displayed.
- **Priority:** Must
- **Notes:** Raised from Should because the address book is the only existing source. **Phone: iPhone**, so the source is a **vCard (.vcf) export** from iCloud/Contacts. **Layout (most cases):** the service name is a heading, with the username and password as bullets below it. Not every entry follows this layout, so the import must tolerate variations and let the user fix entries that didn't parse cleanly. Open question: is each service its **own contact** (name = service, bullets in the notes), or does **one contact's notes** hold many services? Contacts that are real people, not services, must be skipped or easy to exclude.

### W-003 — Status tracking
- **User voice:** I want to see where I am with each service.
- **Outcome:** Each service has a status: *Not started → In progress → Done*, or *Cancel instead* for services to drop.
- **Priority:** Must
- **Notes:** Must not reach "Done" until W-006 is satisfied.

### W-004 — Progress overview
- **User voice:** I want to see at a glance how far I've come and how much time is left.
- **Outcome:** A summary such as "63 of 104 done", plus the days left until 2026-12-31.
- **Priority:** Should
- **Notes:** —

### W-005 — Prioritise critical services
- **User voice:** The most important services should be handled first.
- **Outcome:** Services can be marked critical (e.g. bank, BankID, insurance, anything that sends 2FA codes to the work number), and the list can be sorted or filtered so critical ones come first.
- **Priority:** Must
- **Notes:** Open question: manual flag only, or category-based suggestion? Default assumption: manual flag.

### W-006 — Never lose access via work-number 2FA
- **User voice:** I must never lose access to an account because 2FA or recovery codes still go to my work phone after I've handed it back.
- **Outcome:** Each service records whether 2FA/recovery is tied to the work phone or work email. A service can't be marked Done until its login email, phone, 2FA and recovery details all point to private contacts.
- **Priority:** Must
- **Notes:** Critical to finish before the work phone and work email are deactivated.

### W-007 — No passwords in the app; data stays in the owner's Google
- **User voice:** I don't want passwords stored in the app, and the data should be somewhere I control.
- **Outcome:** The app never stores passwords. The app's own data (inventory and statuses) is stored in the owner's private Google account, in **Google Drive**.
- **Priority:** Must
- **Notes:** Resolved conflict (2026-12-07): **Option A** chosen. Passwords are handled by Google Password Manager (see W-008), not by this app. The alternative (an in-app password vault behind Google login) was rejected for security and time reasons.

### W-008 — Move passwords to Google Password Manager
- **User voice:** I'm fine with keeping usernames and passwords in my Google account.
- **Outcome:** For each service, the password is saved in Google Password Manager (private Google account) and removed from the phone's address book. The app can track this as a checkbox per service.
- **Priority:** Should
- **Notes:** Follows from the W-007 decision. Storing passwords in contacts is exposed (sync to other apps, backups), so this improves security as part of the switch.

## Parking lot
- Discover services by scanning the work mailbox for sign-up or newsletter emails (too large for the December deadline).
- Reminders and notifications for unfinished critical services (not yet confirmed).
- Free-text notes per service (not yet confirmed).
- Mark services that need a phone call or a branch visit instead of an online change (not yet confirmed).
