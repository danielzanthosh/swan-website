# Swan website design

## Direction

The page shows the transition that defines Swan: one source file can run in an interpreter, build as a native executable, or emit LLVM IR. The first screen demonstrates real Swan syntax and actual CLI commands. Installation comes immediately after the hero because the main audience is new users setting up Swan.

The site uses a cool, mineral palette drawn from water and pale sky: deep teal `#10454a`, darkest teal `#0b3339`, mist `#f2f7f6`, clean white `#fbfdfc`, and clear aqua `#8ce0d2`. Text remains dark teal for strong contrast. The wordmark is a simple one-line swan gesture.

Familjen Grotesk is self-hosted for headings and body copy; its SIL Open Font License notice is included with the font. Monospaced system type is reserved for code, commands, and release tags. A Swiss minimal layout keeps the download action and code sample prominent, uses a simple feature list, and avoids repeated feature cards. The repository has no existing logo file, so the page uses a small custom inline swan stroke.

## Interaction and content

- Release tags, notes, downloads, and recent release links come from the public GitHub API.
- The contributors list comes from the repository's public GitHub contributors endpoint.
- Install, update, and uninstall controls switch among the official project scripts for macOS, Linux, and PowerShell on Windows.
- OS selection uses browser platform hints and user-agent fallback; users can always select another system.
- The page and privacy notice explain the GitHub requests and external-link behavior.
- Swan language licensing links to its MIT and Apache-2.0 license files. The source code for this website is separately licensed under MIT.

## Accessibility

Native links and buttons, keyboard focus rings, a skip link, named navigation, live clipboard feedback, mobile navigation state, readable command overflow, and reduced-motion handling are included. Important meaning is expressed in text as well as color.
