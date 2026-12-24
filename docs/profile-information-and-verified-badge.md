# Profile Information and Verified Badge

## Scope

This document records the approved Profile page additions for CheckmaîtréX. These are product requirements; documentation does not mean the features are already implemented or connected to backend services.

## Profile Information fields

Add the following fields to the Profile Information area:

| Field | Meaning | Expected behavior |
|---|---|---|
| Account Status | Current standing of the account. | Display a system/admin-controlled status such as Active, Restricted, or Suspended. Do not let the account holder edit this field. |
| FIDE ID | The player's FIDE identification number, if they have one. | Optional. Show the actual ID when provided; otherwise show "Not available yet" or an equivalent empty state. Do not invent or infer an ID. |
| Profile Visibility | Who can view the player's profile. | Display the selected setting: Public, Friends Only, or Private. This is a preference, not proof that access-control enforcement exists. |
| Last Profile Update | When the profile was most recently saved successfully. | Use a system-generated timestamp, stored consistently (UTC recommended) and displayed in the viewer's local time. Do not update it for an unsuccessful save or a mere page view. |
| Verification Status | The account's verification state. | Display an explicit state such as Not verified, Pending, or Verified only when supported by the authoritative account record. Do not imply that a verified badge is automatically granted by this status. |

If a value is unavailable, use a clear empty state rather than fabricated or placeholder identity data. Keep these fields distinct from Joined, Player ID, Member Since, and CMX Standard Since; each field must have a separately defined meaning.

## Owner/admin-assigned Verified Badge

### Product decision

CheckmaîtréX will support a verified badge visually similar in concept to the familiar circular checkmark used by major social platforms. The badge is an owner/admin-assigned account designation.

- There is **no public application form**, self-service request, or user-submitted badge application flow.
- Only the platform owner or an explicitly authorized administrator may grant or revoke the badge.
- Badge assignment is discretionary and performed manually by the owner/admin.
- Ordinary users cannot grant the badge to themselves, edit its state, or trigger assignment by changing profile fields.
- The badge should appear beside the account's display name in relevant identity surfaces, including the Profile page, when the authoritative account record says it is assigned.
- The badge must not be displayed merely because a user has entered a FIDE ID, selected a chess title, or has a Verification Status value. Those are separate data points.
- The interface should provide an accessible label or tooltip such as "Verified account"; the visual checkmark alone must not be the only indication.

### Authorization and audit requirements

- Badge grant/revoke controls must be restricted to the owner/admin role and enforced by the backend, not only hidden in the frontend.
- Record who made each change, the target account, the action (grant/revoke), and the timestamp in an audit log.
- Prevent ordinary account/profile update endpoints from modifying badge assignment.
- Revocation must remove the badge from all profile and identity surfaces after the authoritative state updates.
- Do not expose private admin notes or internal reasons in public profile data.

### Suggested data model

Use an authoritative account-level field, for example:
- `is_verified_badged` (boolean; default `false`)
- `verified_badge_assigned_at` (nullable timestamp)
- `verified_badge_assigned_by` (nullable admin/owner actor reference)

Use the existing account verification status separately. Final schema names and migration strategy are implementation decisions and must be reviewed against the current backend/database model before changes are made.

## Implementation and verification checklist

- [ ] Add the five Profile Information fields to the profile data contract and UI.
- [ ] Connect Account Status and Verification Status to authoritative account records.
- [ ] Connect FIDE ID to the player's saved profile/account data.
- [ ] Display Profile Visibility from the saved preference and enforce it server-side before claiming privacy behavior is complete.
- [ ] Set Last Profile Update only after a successful profile save.
- [ ] Add the owner/admin-only badge grant and revoke workflow.
- [ ] Enforce badge authorization on the backend and protect it from ordinary profile edits.
- [ ] Add audit logging for badge changes.
- [ ] Display the badge consistently beside the player's name on supported identity surfaces.
- [ ] Add tests for authorization, grant/revoke, visibility enforcement, empty states, timestamps, and badge display.
- [ ] Verify frontend, backend, database, integration, security, and deployment behavior before marking the feature complete.

## Status

**Approved for documentation and future implementation.** No implementation, backend integration, database migration, visual test, or deployment is claimed by this document.
