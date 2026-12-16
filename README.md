# Swan website

A static, dependency-free homepage for the [Swan programming language](https://github.com/danielzanthosh/Swan).

## Run locally

Open `index.html` in a browser or serve this directory with any static file server. The release and contributor sections fetch public information from the GitHub API. If those requests are unavailable, the page links back to GitHub and shows its known release fallback.

The install panel selects a likely operating system from browser platform hints. The visitor can switch systems and choose install, update, or uninstall; each command points to the official scripts in Swan's repository.

## Project notes

- Language license: MIT or Apache-2.0, at the user's option; see Swan's repository.
- Website source license: MIT; see [LICENSE](LICENSE).
- Privacy: see [privacy.html](privacy.html).
- Design system and interaction notes: see [DESIGN.md](DESIGN.md).
- The self-hosted Familjen Grotesk font and its license are in [assets/fonts](assets/fonts).
- The website has no build step, analytics package, cookie, or server-side component.
