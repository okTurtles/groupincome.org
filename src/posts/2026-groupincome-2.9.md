---
title: Group Income 2.9
description: Robustness and Polish
author: Group Income Team
date: December 16, 2026
image: '/wp-content/uploads/2026/12/gi_2.9.jpg'
isoDate: '2026-12-16T07:00:00Z'
pubDate: '2026-12-16T07:00:00Z'
layout: "../layouts/BlogPost.astro"
permalink: /2026/16/group-income-2.9/
categories:
    - Releases
---

With each release, Group Income moves further beyond its experimental roots. We are building a rock-solid foundation — not just for Group Income itself, but for an entire ecosystem of software to come. This release is another major step in that direction.

### Official Docker Release

Group Income 2.9 is the first release that makes it trivial to self-host Group Income.

You can run this release by fetching `okturtles/groupincome:2.9.3` [from DockerHub](https://hub.docker.com/r/okturtles/groupincome).

<a href="https://hub.docker.com/r/okturtles/groupincome"><img src="/wp-content/uploads/2026/12/dgi.jpg" class="aligncenter" width="987" alt="Group Income logo next to docker logo." /></a>

### Served by an independent Chelonia

Group Income 2.9 is the first release of Group Income to be served by a 100% independent Chelonia.

Chelonia — the framework that powers Group Income — is not yet officially released, but this brings us much closer to that goal.

Previously, the two projects were much more integrated. Now, they're fully separate.

### Robustness and polish

We resolved several bugs that could cause messages to appear unsent or fail to arrive. (If you notice any remaining edge cases, please let us know!)

If there are connection issues with the server, Group Income is now better at notifying you about them:

<img src="/wp-content/uploads/2026/12/connection-trouble.png" class="aligncenter" width="987" alt="Connection banner: Some updates are not arriving. New messages may not show up. Retry now" />

### Voice messages

You can now record voice memos and send them in chat. This feature builds on the audio player introduced in 2.8.

As with everything else in Group Income, these memos are protected by [end-to-end encryption](https://shelterprotocol.net/). We cannot listen to them.

<video src="/wp-content/uploads/2026/12/voicememo.mp4" class="aligncenter" width="987" controls playsinline preload="metadata"></video>

### Messages never arrive out of order

In many E2EE messengers (like Signal), it's possible for messages to arrive out of order. Person A sees messages `[a, b, c]`, and Person B sees `[c, a, b]` (or some other order).

<img src="/wp-content/uploads/2026/12/message-order.svg" class="aligncenter" width="987" alt="Other E2EE messengers: Person A and Person B can see messages in a different order. Group Income: the server guarantees the order, so both see the same order." />

At the protocol level, Group Income guarantees deterministic message ordering. While a few UI rendering bugs previously caused messages to display out of sequence on screen, this release squashes them.

If you ever see messages displayed differently from how your chat partner sees them, please let us know! That would mean another rendering bug.

### Toasts

We've added an important new UI component called a "toast" for displaying errors and other useful messages to the user.

Previously, Group Income had to rely on banners and dialogs. Toasts make the overall experience much cleaner.

<img src="/wp-content/uploads/2026/12/warning-toast.png" class="aligncenter" alt="Warning toast: Example Warning. Something happened!" />

### Emoji shortcut `:`

You can finally bring up emojis by typing `:` followed by the emoji name — especially handy when using a physical keyboard.

The emoji picker has also been updated with all the latest emoji.

<img src="/wp-content/uploads/2026/12/emojis.png" class="aligncenter" alt="Typing :cowb in a message shows the suggestion :face_with_cowboy_hat:" />

### Better debug logging

Debugging problems in an app where everything is end-to-end encrypted is a bit more difficult than in a standard app.

In traditional client-server apps, developers can see everything that happens. Group Income is quite different.

This release adds optional "contract journals" that can be included with the logs. These improve our ability to diagnose issues by inspecting contract state transitions. At the same time, we've ensured that all private information in the journals is redacted so they are completely safe to share.

<img src="/wp-content/uploads/2026/12/journals.png" class="aligncenter" width="653" alt="Application logs page with the Include contract journals checkbox" />

-----

These are just a few highlights of this release. Here is everything new in this update:

### Release Notes

**New Features**

- Voice messages: record and send voice recordings in chat
- Audio attachments can be played before you send them
- Emoji shortcut menu: type `:` while writing a message to quickly pick an emoji
- Toast notifications: short messages that disappear on their own or can be dismissed
- Pasting a link over selected text now turns it into a Markdown link
- Option to include contract journals when exporting app logs, with private details hidden
- "Retry now" button on the connection banner

**Improvements**

- Upgraded emoji picker: more emojis, better dark mode, and no more images loaded from outside sites
- Typing in chat is now faster and smoother
- Lower memory usage
- Fewer unnecessary username lookups, reducing network traffic
- Message edit box now grows to fit long messages
- Only one message can be edited at a time, with a prompt before discarding unsaved changes
- Message editor stays open until your edit is saved, and keeps your text if saving fails
- Code blocks in chat now wrap long lines and show line numbers
- Tables in chat no longer overflow the chat area
- Smoother animation when opening the user settings menu
- Oversized attachments no longer block the other files from being attached
- Connection banner now shows the real connection status and warns when updates may be delayed
- App keeps trying to reconnect for as long as it's open
- Banner messages are now announced reliably by screen readers
- "Copied to clipboard" is now a toast and no longer hides connection or error banners
- Sharing logs falls back to a download when the browser can't share files
- Better keyboard navigation for tooltips and the "Add reaction" button
- Error messages no longer repeat themselves when an action fails
- Bumped dependencies

**Bugfixes**

- Chat messages no longer appear out of order when others arrive while yours is sending
- Messages sent after waking from sleep or a network change no longer stay pending and vanish
- Messages that can't be sent now go back into the message box instead of being lost
- "Resend message" now sends a failed message only once
- Messages with failed attachment uploads no longer get stuck on "sending"
- "Less than 1 week left" reminder no longer shows up again and again
- Messages containing bare links now render correctly
- Voice messages recorded in Chrome or Brave now play correctly in Firefox
- Videos in pinned messages now play instead of closing the pop-up
- SVG and small images now show properly in chat image previews
- "Add reaction" pop-up now opens in the right place when used with the keyboard
- Emoji picker no longer overflows the screen
- Scrollbar no longer flickers when opening the message menu
- Message "more options" menu now opens reliably in all browsers
- Horizontal lines typed with `-----` are now visible in light and dark mode
- Inline code inside headings now renders at the correct size
- Markdown inside links now renders correctly
- Channel names inside code blocks no longer turn into `#null` when editing a message
- Unread indicator no longer gets stuck after messages are deleted
- Form errors now clear once the problem is fixed
- `.mov` videos now play on Brave
- Fixed cases where members couldn't get the keys needed to read a channel
- App version in settings now shows the correct number

[Full release notes](https://github.com/okTurtles/group-income/releases/tag/v2.9.3)

-----

We hope you enjoy this release!

Try it out on [our official server](https://groupincome.app)!

💌 Subscribe to our low-volume newsletter at the bottom of this page and [follow us](https://crib.social/groupincome) on the Fediverse (where we aren't silenced by algorithms!) for the latest news about Group Income, Chelonia, and more!

👇👇👇
