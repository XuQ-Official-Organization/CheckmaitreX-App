# Notifications — Product and Backend Requirements

## Purpose

The Notifications area provides a persistent, time-ordered history of relevant chess, community, learning, tournament, account, store, support, and platform activity.

## Notification grouping

Group notifications by their creation timestamp using the user's local calendar date:

- **Today** — created on the current local date.
- **Yesterday** — created on the previous local date.
- **Previous 7 Days** — created during the seven calendar days before yesterday.
- **Earlier** — older than the Previous 7 Days group, but still within the retention window.

Groups with no matching notifications should be omitted. The list should be ordered newest first.

## Read and interaction behavior

- New notifications are unread by default.
- Unread notifications must have a visible unread indicator and contribute to the unread count.
- Opening a notification marks that notification as read and navigates to its relevant destination when one is available.
- **Mark all read** marks every currently unread notification as read.
- Reading a notification does not remove it from the history and does not reset its retention period.
- Notifications without a valid destination should still be viewable; do not navigate to an unrelated page.

## Retention and automatic deletion

- Keep each notification for **30 days from its creation timestamp**.
- Automatically delete notifications once they reach or exceed 30 days of age.
- The 30-day retention period applies to both read and unread notifications.
- Reading, opening, or marking a notification as read must not extend the 30-day period.
- Expired notifications must no longer appear in the user's notification history or unread count.
- Enforce expiry on the backend using the authoritative creation timestamp. The frontend may hide expired items for presentation, but frontend filtering alone is not sufficient.
- Run a scheduled cleanup or an equivalent reliable backend expiry process. Cleanup must be idempotent and safe to retry.
- Use a consistent UTC timestamp for storage and calculate display groups using the user's local timezone.

## History loading

- Support pagination or **Load More** so older notifications can be retrieved without loading the entire history at once.
- Pagination must respect newest-first ordering and the 30-day retention boundary.

## Implementation and verification notes

This document defines the intended product behavior. It does **not** assert that backend persistence, scheduled cleanup, pagination, or automatic deletion has already been implemented. Those items must be implemented and verified before this requirement is considered complete.
