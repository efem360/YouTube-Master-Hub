# YouTube Master Hub — Privacy Policy

<a href="./README.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](./README.md) · [Documentation](./docs/SOURCE-CATALOG.md) · [Changelog](./CHANGELOG.md) · [Security](./SECURITY.md) · [Türkçe](./PRIVACY.tr.md)


**Effective date:** 10 December 2026

YouTube Master Hub is a browser extension maintained by the project owner at [efem360/YouTube-Master-Hub](https://github.com/efem360/YouTube-Master-Hub). This policy describes data handled by the extension.

## 1. Data stored locally

The extension uses the browser's local extension storage for preferences and feature data, which may include:

- Enabled/disabled module states and module settings.
- User-created filters, blocklists, allowlists and other configuration.
- Locally generated random identifiers used by SponsorBlock and DeArrow contribution features.
- Cached feature results and other operational state.

If you enter the optional shared API key, it is stored in the browser extension’s local storage without additional encryption. A settings backup is saved as a local JSON file and can contain that key, local service identifiers, subscription data and other saved settings. Keep the file private; the project does not receive a copy. Only export or import files you trust.

SponsorBlock and DeArrow each use a random service-specific identifier generated on the device. When a contribution or vote is submitted, the respective service receives that local pseudonymous identifier. The Public User ID shown in the panel is derived from the local identifier using SHA-256. These identifiers are not the user's name or email address, but can link contributions from the same installation.

## 2. Data sent to third-party services

The extension does not operate its own analytics or data-collection server. Some optional modules communicate directly with the following third-party services when those modules are enabled or when the user invokes a contribution action:

### Return YouTube Dislike
- Service: `returnyoutubedislikeapi.com`
- The extension requests dislike statistics for the currently viewed YouTube video.
- The request includes that video's YouTube video ID.

### SponsorBlock
- Service: `sponsor.ajay.app`
- For segment lookup, the extension sends a shortened prefix of a SHA-256 hash of the video ID and the selected segment categories/action types. The full video ID is not included in that lookup request.
- When the user votes on a segment, the request can include the video ID, segment UUID, vote or category correction, and the local pseudonymous user ID.
- When the user submits segment data, the submission can include the video ID, segment timestamps, category/action type, video duration and local pseudonymous user ID.

### DeArrow
- Service: `sponsor.ajay.app`
- For branding lookup, the extension sends a shortened prefix of a SHA-256 hash of the video ID. The response is matched locally to the video ID.
- When the user submits a title/thumbnail suggestion or a casual vote, the request can include the video ID, suggested title, thumbnail timestamp/original-thumbnail choice, video duration, vote/category information and local pseudonymous user ID.
- Thumbnail assets may be requested from `dearrow-thumb.ajay.app` using the video ID, timestamp, and, when supplied, title and thumbnail generation options.
- SponsorBlock segment submissions and DeArrow contribution requests may include the extension identifier and version.

The extension sends these requests without attaching browser cookies or YouTube account credentials (`credentials: omit`). The third-party services receive the network request and may independently process technical connection data such as the request IP address under their own policies.

## 3. Data not collected by the project

The project does not operate an account system and does not request or collect users' names, email addresses, passwords, payment details or precise location. The project does not run its own usage analytics or telemetry service.

This statement concerns services operated by the project. YouTube and the third-party services listed above operate independently and are governed by their own privacy policies.

## 4. User control

- Modules that use third-party services can be left disabled in the extension panel.
- SponsorBlock and DeArrow contribution actions are user-initiated; no contribution is submitted merely by opening a video.
- Disabling the relevant module prevents its normal feature requests from running.
- Local extension data can be removed through the browser's extension-data controls or by uninstalling the extension.

## 5. Retention and third-party processing

The extension keeps settings, generated identifiers and caches in local browser storage. The project owner does not receive a copy of this local data.

Data sent to Return YouTube Dislike, SponsorBlock or DeArrow is processed by those independent services. Their retention periods, server logs and further uses are controlled by their respective operators; the project owner cannot set or verify those practices. Review the providers' current privacy information before using their network-dependent features.

## 6. Changes and contact

This policy may be updated when the extension's data handling changes. The current version is maintained in the public repository.

For privacy questions or reports, use the project's [GitHub Issues](https://github.com/efem360/YouTube-Master-Hub/issues).

