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

Players should be able to create, edit/replace, and delete their own Note. The active Note should be temporary rather than permanent profile content.

The following behavior is a proposed baseline inspired by Messenger and requires final product confirmation before implementation:
- Short text and emoji content.
- A maximum length of 60 characters.
- Automatic expiration 24 hours after creation.
- Creating a new Note replaces the player's previous active Note.
- The player can delete the active Note before it expires.

The system must determine active/expired state using authoritative timestamps, not the device clock. Expired or deleted Notes must stop appearing across all profile-icon surfaces.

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

## Backend, database, and security requirements

- Store the Note with an account/player reference, content, creation timestamp, expiration timestamp, and lifecycle state (or an equivalent derivable state).
- Enforce content length and allowed content server-side.
- Enforce ownership for create, update/replace, and delete operations.
- Determine expiration server-side and ensure expired Notes are excluded from all relevant profile-icon data responses.
- Apply authorization and profile/social visibility checks server-side; hiding a bubble in the frontend alone is not sufficient.
- Ensure updates and deletions propagate consistently to all surfaces that render the player's profile icon.
- Prevent stale client caches from continuing to show deleted or expired Notes beyond the defined refresh behavior.
- Avoid exposing private Note data through public or unauthorized APIs.

## Implementation and verification checklist

- [ ] Confirm final Note length, supported content types, and expiration duration.
- [ ] Confirm audience/privacy controls and whether Notes support replies or private-message entry.
- [ ] Define the canonical active-Note data contract and lifecycle.
- [ ] Implement create, replace/update, and delete operations with server-side ownership checks.
- [ ] Implement authoritative expiration handling.
- [ ] Add the conditional Notes bubble to every supported player profile-icon surface across the app.
- [ ] Ensure no bubble or placeholder appears when no active Note exists.
- [ ] Ensure expiry and deletion remove the bubble consistently across all surfaces.
- [ ] Enforce profile/social visibility and prevent unauthorized Note access.
- [ ] Test active, absent, expired, deleted, replaced, unauthorized, and stale-cache states.
- [ ] Verify responsive layout, accessibility, and conflicts with avatar decorations, verified badges, and presence indicators.
- [ ] Verify frontend, backend, database, integrations, security, and deployment behavior before marking the feature complete.

## Status

**Cross-app Notes-bubble placement and conditional-display rule approved for documentation.** The 60-character limit, 24-hour lifetime, emoji support, audience controls, and reply behavior are documented as proposed/pending decisions where noted. This document does not claim that Player Notes or any UI, backend, database, integration, or tests are implemented.
