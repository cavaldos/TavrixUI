# TavrixUI

React components for building AI products: chat interfaces, agent timelines, approval cards, and the tables and screens around them. TavrixUI is free for everyone, with no paid tier or account required. Try the live previews, copy the React and Tailwind source where available, or install a published package with shadcn. Your app still owns the data, permissions, and agent runtime.

[Browse the library](https://tavrixui.vercel.app/components) · [Install a component](#install) · [Documentation](https://tavrixui.vercel.app/docs) · [Design system](https://tavrixui.vercel.app/design-system)

[![TavrixUI homepage in dark mode with previews of agent tools, charts, and a color picker](./.github/assets/readme/homepage.webp)](https://tavrixui.vercel.app)

## Install

Use React 19 and Tailwind CSS v4. In a project that already uses shadcn, install a registry component by URL:

```bash
npx shadcn@latest add https://tavrixui.vercel.app/r/separator.json
```

If you don't have a `components.json` yet, run `npx shadcn@latest init` first. If you install components often, add the registry to `components.json` so you can run `npx shadcn@latest add @tavrixui/separator` instead:

```json
{
  "registries": {
    "@tavrixui": "https://tavrixui.vercel.app/r/{name}.json"
  }
}
```

The installed component imports its own CSS. With the default shadcn UI alias:

```tsx
import { Separator } from "@/components/ui/tavrixui/separator";

export function RunDivider() {
  return <Separator decorative={false} label="Run details" />;
}
```

Prefer to copy it by hand? Open the [Separator preview](https://tavrixui.vercel.app/components/separator), select **Code**, and copy the TSX, CSS, and license notice. Import the copied CSS after `@import "tailwindcss";` in your main stylesheet if the component doesn't already import it. For editor and agent setup, see [Use with MCP](https://tavrixui.vercel.app/docs#mcp).

## Showcase

[![TavrixUI component library in light mode, with the catalog sidebar expanded and live Agent Branches and Agent Checkpoints previews](./.github/assets/readme/component-library.webp)](https://tavrixui.vercel.app/components)

| [Agent Metro Map](https://tavrixui.vercel.app/components/agent-metro-map) | [Approval Gates](https://tavrixui.vercel.app/components/approval-gates) |
| --- | --- |
| ![Colored transit lines with shared stations](./.github/assets/readme/agent-metro-map.webp) | ![Proposed pricing change shown as a diff, with Approve and Reject actions](./.github/assets/readme/approval-gates.webp) |
| Follow work across agents and see where they hand it off. [Demo source](./src/catalog/code/components/agent-metro-map/) | Review a proposed change before it goes ahead. [Demo source](./src/catalog/code/components/approval-gates/) |

These screenshots show the React previews built in this repository. The shadcn registry contains packaged components. The catalog also includes local demos that aren’t packaged for installation, plus items still in development. Local demos are not source code from upstream paid products.

## Run locally

The catalog uses Next.js and requires Node.js 20.9 or newer.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The [catalog manifest](./public/catalog/components.json) lists the entries and their files; [the examples module](./src/app/catalog-examples.tsx) connects entries to live previews.

To edit catalog statuses locally, copy [`.env.example`](./.env.example) to `.env`, set `NEXT_PUBLIC_CATALOG_MODE=dev`, and restart the server. This enables `/manager` and saves changes to [`.status-overrides.json`](./.status-overrides.json).

## Contribute

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the review workflow, or [open an issue](https://github.com/cavaldos/TavrixUI/issues/new/choose) for a broken preview or install. With the local server running, `node scripts/smoke-registry.mjs` checks the installable registry entries.

## License

Components published in the shadcn registry are adapted from MIT-licensed source. Keep the [MIT notice](./public/catalog/AFFECTUI-LICENSE.txt) when copying or redistributing those files. Local demos carry their own source headers; logos shown in previews belong to their owners.
