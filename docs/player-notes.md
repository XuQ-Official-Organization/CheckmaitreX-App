# Player Notes

## Purpose

**Player Notes** are short, temporary status messages inspired by the Notes experience in Meta Messenger. They let players share a brief thought, update, or conversation starter without changing their permanent profile information.

Player Notes are separate from **Highlights**:
- **Player Notes** are temporary, player-authored messages.
- **Highlights** showcase the player's highest qualifying accomplishment according to the separate Highlights rules.

## Approved display rule

The Notes bubble is associated with the player's profile icon and is not restricted to the Profile page.

- Wherever CheckmaîtréX displays a player's profile icon, the interface should also display that player's active Notes bubble.
- Show the bubble only when that player currently has an active Note.
- If the player has no active Note, render no bubble or empty placeholder. Do not show an empty speech bubble.
- When a Note expires or is deleted, remove its bubble from every supported profile-icon surface.
- The same active Note and visibility decision should be reflected consistently wherever that player's profile icon appears.
- The bubble must be visually anchored to the correct player's icon and must not obscure the avatar, verified badge, or essential controls.

Examples of applicable surfaces include the Profile page, friends lists, player search results, player cards, and other views that display a player's profile icon. This is a cross-app display rule, not a request to add Notes bubbles to unrelated icons or generic system avatars.

## Note creation and lifecycle

Players should be able to create, edit/replace, and delete their own Note. The active Note is temporary rather than permanent profile content.

### Character limit

- A Note may contain up to **60 characters**.
- Enforce the limit in both the interface and backend so it cannot be bypassed through direct requests.
- Define character counting consistently for Unicode and emoji (for example, user-perceived grapheme clusters rather than raw UTF-16 code units) during implementation.

### Expiration choices

When creating a Note, the player can choose one of four expiration durations:

- **3 hours**
- **6 hours**
- **12 hours**
- **24 hours**

The selected duration is measured from the Note's successful creation time. The Note expires automatically when that duration elapses. The system must use authoritative server timestamps, not the device clock.

- Creating a new Note replaces the player's previous active Note.
- The player can delete the active Note before it expires.
- Expired or deleted Notes must stop appearing across all profile-icon surfaces.
- If no duration is selected, the interface must require a valid choice or apply a clearly documented default; do not silently invent a default.

## Suspicious-content detection

Player Notes must be checked automatically for suspicious content when a player enters or submits a Note.

- The system should screen Note content for suspicious or potentially abusive material before it is displayed to other players.
- Detection should be designed to identify relevant risks such as scams/phishing attempts, malicious links, spam, impersonation attempts, harassment, threats, and attempts to share sensitive personal information.
- Detection must not rely only on a client-side check; validation and enforcement must be performed by trusted backend services.
- Record appropriate moderation signals and outcomes securely, with access limited to authorized moderation processes.
- Do not expose internal detection rules or sensitive moderation signals to ordinary users.

The exact response to a suspicious Note—such as blocking publication, asking the player to edit it, temporarily holding it for review, or allowing it with restrictions—requires a documented moderation policy before implementation. Detection must be tested for false positives and false negatives, and should not automatically label a player as malicious solely because a Note was flagged.

## Interaction and privacy

- A Note belongs to the account that created it; users must not be able to edit or delete another player's Note.
- Apply the player's approved profile/social visibility rules when deciding who can see the Note.
- Do not expose Notes to viewers who are not permitted to view that player's relevant social/profile information.
- The exact audience controls and whether selecting a Note opens a reply/private-message flow remain product decisions pending confirmation.
- Do not make Notes a public announcement or notification by default unless a separate product decision defines that behavior.

## UI and accessibility

- Use a compact speech/thought bubble visually attached to the profile icon, consistent with the product's design system.
- Keep the Note readable at supported screen sizes; define truncation and full-text access behavior during design.
- Provide accessible text for assistive technology, identifying the content as the player's Note.
- Ensure the bubble does not cover the profile photo, verified badge, presence indicator, or important interactive elements.
- When there is no active Note, do not reserve visible bubble space or render a bubble shell.
- Provide a clear way to choose the expiration duration when creating a Note and communicate when it will expire.

## Backend, database, and security requirements

- Store the Note with an account/player reference, content, creation timestamp, selected expiration duration, expiration timestamp, and lifecycle state (or an equivalent derivable state).
- Enforce the 60-character limit, supported content, and valid expiration choices server-side.
- Enforce ownership for create, update/replace, and delete operations.
- Determine expiration server-side and ensure expired Notes are excluded from all relevant profile-icon data responses.
- Run suspicious-content detection through trusted backend validation before publication, according to an approved moderation policy.
- Apply authorization and profile/social visibility checks server-side; hiding a bubble in the frontend alone is not sufficient.
- Ensure updates and deletions propagate consistently to all surfaces that render the player's profile icon.
- Prevent stale client caches from continuing to show deleted or expired Notes beyond the defined refresh behavior.
- Avoid exposing private Note data or internal moderation signals through public or unauthorized APIs.

## Implementation and verification checklist

- [ ] Implement and test the 60-character limit, including emoji and Unicode counting.
- [ ] Implement the four expiration choices: 3, 6, 12, and 24 hours.
- [ ] Define and document the behavior when no expiration choice is selected.
- [ ] Define the suspicious-content categories, detection approach, and moderation response policy.
- [ ] Test suspicious-content detection for false positives, false negatives, and bypass attempts.
- [ ] Define the canonical active-Note data contract and lifecycle.
- [ ] Implement create, replace/update, and delete operations with server-side ownership checks.
- [ ] Implement authoritative expiration handling.
- [ ] Add the conditional Notes bubble to every supported player profile-icon surface across the app.
- [ ] Ensure no bubble or placeholder appears when no active Note exists.
- [ ] Ensure expiry and deletion remove the bubble consistently across all surfaces.
- [ ] Enforce profile/social visibility and prevent unauthorized Note access.
- [ ] Test active, absent, each expiration duration, expired, deleted, replaced, suspicious, unauthorized, and stale-cache states.
- [ ] Verify responsive layout, accessibility, and conflicts with avatar decorations, verified badges, and presence indicators.
- [ ] Verify frontend, backend, database, integrations, security, and deployment behavior before marking the feature complete.

## Status

**Approved for documentation:** cross-app conditional Notes-bubble placement, 60-character maximum, selectable 3/6/12/24-hour expiration, and automatic suspicious-content detection. The exact moderation response, audience/privacy controls, and reply behavior remain pending product decisions. This document does not claim that Player Notes or any UI, backend, database, integration, moderation system, or tests are implemented.
