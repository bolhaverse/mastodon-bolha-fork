# Mastodon, bolha build

The [Mastodon](https://github.com/mastodon/mastodon) that runs [bolha.us](https://bolha.us), with
posts and bios of up to 2400 characters, 24 profile fields, polls with 12 options, Markdown,
self-destructing posts, local-only posts, links without trackers, a notifications tab for bots,
lighter photos and videos, and our own theme, [Bolha UI](https://ui.bolha.us/en/). Everything else
is the upstream code of each release. This is an independent build, not affiliated with the Mastodon
project.

**The full tour, with details and screenshots: [custom.bolha.us](https://custom.bolha.us/en/)**
([em português](https://custom.bolha.us)).

The canonical repository is
[open/custom/mastodon](https://gitlab.gutocarvalho.net/open/custom/mastodon) on our GitLab; on
GitHub it is a read-only mirror.

## What changes

| | Upstream | Here |
|---|---|---|
| Post length | 500 characters | 2400 |
| Bio | 500 characters | 2400 |
| Profile fields | 4 | 24 |
| Pinned posts | 5 | 12 |
| Poll options | 4, of 50 characters | 12, of 60 |
| Short mutes | 6 hours and up | also 10, 30 and 60 minutes |
| API rate limits | default | doubled (sign-in and sign-up unchanged) |

**Writing**
- Markdown posts: headings, lists and highlighted code
- Self-destructing posts, from 15 minutes to 24 hours
- Local-only posts, which never federate
- An optional window that asks who can see each new post

**Reading**
- Posts collapse only above 100 lines
- Exact post time and visibility icons in color
- A "Don't want to see" button on each post
- An optional notifications tab for bots
- Links shown without `utm_*`, `fbclid` and other trackers
- [Bolha UI](https://ui.bolha.us/en/), our theme, in 8 colors

**Sign-ups**
- `POST /api/v1/admin/accounts/:id/confirm` in the admin API: confirms the e-mail of an approved
  account, for a sign-up panel that already verified the address

**Media**
- Large PNG photos are stored as JPEG
- Uploaded videos are kept to 1920 px and about 5.5 Mbit/s
- An optional preference loads the whole video before playing it, for slow or unstable connections

## Branches and tags

Each release is a branch, `bolha-X.Y.Z`: the upstream tag `vX.Y.Z` with our commits on top. The
newest one is the default branch. To read exactly what we change in 5.0.4:

```bash
git log v5.0.4..bolha-5.0.4
```

`vX.Y.Z-bolha-prod-N` tags mark what went to production.

## Container images

The images are in our public registry; pulling needs no account. There are two per release, as in
upstream Mastodon, built for linux/amd64:

| Image | Used by |
|---|---|
| `registry.gutocarvalho.net/images/mastodon:vX.Y.Z-web-bolha-prod-N` | web and sidekiq |
| `registry.gutocarvalho.net/images/mastodon:vX.Y.Z-streaming-prod-N` | streaming |

There is no `latest` tag, and older builds are removed over time: pick the current tags at
[custom.bolha.us](https://custom.bolha.us/en/) or in the
[list of tags](https://gitlab.gutocarvalho.net/images/mastodon/container_registry).

They replace the upstream images in your `docker-compose.yml`. Use the same Mastodon version you
already run, back up the database, swap the web, sidekiq and streaming images together and run the
migrations; the steps are at [custom.bolha.us](https://custom.bolha.us/en/).

## Credits and license

Markdown, local-only posts and colored visibility icons come from
[glitch-soc](https://github.com/glitch-soc/mastodon); the tracker list comes from
[yonder](https://git.platypush.tech/blacklight/yonder). Same license as Mastodon:
[AGPL-3.0](LICENSE).

The upstream README follows.

---

> [!NOTE]
> Want to learn more about Mastodon?
> Click below to find out more in a video.

<p align="center">
  <a style="text-decoration:none" href="https://www.youtube.com/watch?v=IPSbNdBmWKE">
    <img alt="Mastodon hero image" src="./docs/hero-nodes.gif" />
  </a>
</p>

<p align="center">
  <a style="text-decoration:none" href="https://github.com/mastodon/mastodon/releases">
    <img src="https://img.shields.io/github/release/mastodon/mastodon.svg" alt="Release" /></a>
  <a style="text-decoration:none" href="https://github.com/mastodon/mastodon/actions/workflows/test-ruby.yml">
    <img src="https://github.com/mastodon/mastodon/actions/workflows/test-ruby.yml/badge.svg" alt="Ruby Testing" /></a>
  <a style="text-decoration:none" href="https://crowdin.com/project/mastodon">
    <img src="https://d322cqt584bo4o.cloudfront.net/mastodon/localized.svg" alt="Crowdin" /></a>
  <a href="https://digitalpublicgoods.net/r/mastodon"><img src="https://img.shields.io/badge/Verified-DPG-3333AB?logo=data:image/svg%2bxml;base64,PHN2ZyB3aWR0aD0iMzEiIGhlaWdodD0iMzMiIHZpZXdCb3g9IjAgMCAzMSAzMyIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTE0LjIwMDggMjEuMzY3OEwxMC4xNzM2IDE4LjAxMjRMMTEuNTIxOSAxNi40MDAzTDEzLjk5MjggMTguNDU5TDE5LjYyNjkgMTIuMjExMUwyMS4xOTA5IDEzLjYxNkwxNC4yMDA4IDIxLjM2NzhaTTI0LjYyNDEgOS4zNTEyN0wyNC44MDcxIDMuMDcyOTdMMTguODgxIDUuMTg2NjJMMTUuMzMxNCAtMi4zMzA4MmUtMDVMMTEuNzgyMSA1LjE4NjYyTDUuODU2MDEgMy4wNzI5N0w2LjAzOTA2IDkuMzUxMjdMMCAxMS4xMTc3TDMuODQ1MjEgMTYuMDg5NUwwIDIxLjA2MTJMNi4wMzkwNiAyMi44Mjc3TDUuODU2MDEgMjkuMTA2TDExLjc4MjEgMjYuOTkyM0wxNS4zMzE0IDMyLjE3OUwxOC44ODEgMjYuOTkyM0wyNC44MDcxIDI5LjEwNkwyNC42MjQxIDIyLjgyNzdMMzAuNjYzMSAyMS4wNjEyTDI2LjgxNzYgMTYuMDg5NUwzMC42NjMxIDExLjExNzdMMjQuNjI0MSA5LjM1MTI3WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==" alt="DPG Badge"/></a>
</p>

Mastodon is a **free, open-source social network server** based on [ActivityPub](https://www.w3.org/TR/activitypub/) where users can follow friends and discover new ones. On Mastodon, users can publish anything they want: links, pictures, text, and video. All Mastodon servers are interoperable as a federated network (users on one server can seamlessly communicate with users from another one, including non-Mastodon software that implements ActivityPub!)

## Navigation

- [Project homepage 🐘](https://joinmastodon.org)
- [Donate to support development 🎁](https://joinmastodon.org/sponsors#donate)
  - [View sponsors](https://joinmastodon.org/sponsors)
- [Blog 📰](https://blog.joinmastodon.org)
- [Documentation 📚](https://docs.joinmastodon.org)
- [Official container image 🚢](https://github.com/mastodon/mastodon/pkgs/container/mastodon)

## Features

<img src="./app/javascript/images/elephant_ui_working.svg?raw=true" align="right" width="30%" />

**Part of the Fediverse. Based on open standards, with no vendor lock-in.** - the network goes beyond just Mastodon; anything that implements ActivityPub is part of a broader social network known as [the Fediverse](https://jointhefediverse.net/). You can follow and interact with users on other servers (including those running different software), and they can follow you back.

**Real-time, chronological timeline updates** - updates of people you're following appear in real-time in the UI.

**Media attachments** - upload and view images and videos attached to the updates. Videos with no audio track are treated like animated GIFs; normal videos loop continuously.

**Safety and moderation tools** - Mastodon includes private posts, locked accounts, phrase filtering, muting, blocking, and many other features, along with a reporting and moderation system.

**OAuth2 and a straightforward REST API** - Mastodon acts as an OAuth2 provider, and third party apps can use the REST and Streaming APIs. This results in a [rich app ecosystem](https://joinmastodon.org/apps) with a variety of choices!

## Deployment

### Tech stack

- [Ruby on Rails](https://github.com/rails/rails) powers the REST API and other web pages.
- [PostgreSQL](https://www.postgresql.org/) is the main database.
- [Redis](https://redis.io/) and [Sidekiq](https://sidekiq.org/) are used for caching and queueing.
- [Node.js](https://nodejs.org/) powers the streaming API.
- [React.js](https://reactjs.org/) and [Redux](https://redux.js.org/) are used for the dynamic parts of the interface.
- [BrowserStack](https://www.browserstack.com/) supports testing on real devices and browsers. (This project is tested with BrowserStack)
- [Chromatic](https://www.chromatic.com/) provides visual regression testing. (This project is tested with Chromatic)

### Requirements

- **Ruby** 4.0
- **PostgreSQL** 14+
- **Redis** 7.2+
- **Node.js** 24+
- **FFmpeg** 5.1+

This repository includes deployment configurations for **Docker and docker-compose**, as well as for other environments like Heroku and Scalingo. For Helm charts, reference the [mastodon/chart repository](https://github.com/mastodon/chart). A [**standalone** installation guide](https://docs.joinmastodon.org/admin/install/) is available in the main documentation.

## Contributing

Mastodon is **free, open-source software** licensed under **AGPLv3**. We welcome contributions and help from anyone who wants to improve the project.

You should read the overall [CONTRIBUTING](https://github.com/mastodon/.github/blob/main/CONTRIBUTING.md) guide, which covers our development processes.

You should also read and understand the [CODE OF CONDUCT](https://github.com/mastodon/.github/blob/main/CODE_OF_CONDUCT.md) that enables us to maintain a welcoming and inclusive community. Collaboration begins with mutual respect and understanding.

You can learn about setting up a development environment in the [DEVELOPMENT](docs/DEVELOPMENT.md) documentation.

If you would like to help with translations 🌐 you can do so on [Crowdin](https://crowdin.com/project/mastodon).

## LICENSE

Copyright (c) 2016-2026 Eugen Rochko (+ [`mastodon authors`](AUTHORS.md))

Licensed under GNU Affero General Public License as stated in the [LICENSE](LICENSE):

```text
Copyright (c) 2016-2026 Eugen Rochko & other Mastodon contributors

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU Affero General Public License as published by the Free
Software Foundation, either version 3 of the License, or (at your option) any
later version.

This program is distributed in the hope that it will be useful, but WITHOUT
ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
FOR A PARTICULAR PURPOSE. See the GNU Affero General Public License for more
details.

You should have received a copy of the GNU Affero General Public License along
with this program. If not, see https://www.gnu.org/licenses/
```
