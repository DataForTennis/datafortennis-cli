# Data for Tennis CLI

Check whether a tennis dataset fits your project before you sign up. The CLI reports how many observed singles matches in an ATP or Challenger event have point-by-point records, shows sample rows and compares API plans. It uses public endpoints without API keys or runtime dependencies.

## Try it with Node.js 22 or later

Run a single public coverage check with [datafortennis-cli on npm](https://www.npmjs.com/package/datafortennis-cli).

```sh
npx datafortennis-cli coverage --year 2025 --name Wimbledon --json
```

For regular use, install the CLI and check the connection.

```sh
npm install -g datafortennis-cli
datafortennis doctor
datafortennis sample --json
```

The package name is `datafortennis-cli` and the installed command is `datafortennis`. The [public sandbox](https://docs.datafortennis.com/start-here/sandbox) serves a fixed sample without consuming your API allowance.

To run from a source checkout, build the executable locally.

```sh
npm ci --ignore-scripts
npm run build
node dist/cjs/cli.js coverage --year 2025 --name Wimbledon --json
```

Read the numerator, denominator, unit and observation date together. An event with partial coverage can include matches with missing points. A missing denominator means unknown coverage. See the [coverage explorer](https://datafortennis.com/coverage) for definitions.

## Choose a command

The executable is `datafortennis`. The [Node SDK](https://github.com/DataForTennis/datafortennis-node) is a separate library for applications.

| Command | Result |
| --- | --- |
| `datafortennis coverage --year 2025 --name Wimbledon` | Observed counts by singles edition. The defaults are `--circuit atp` and `--field pbp`. |
| `datafortennis coverage --circuit challenger --year 2025 --field rally` | Point records with rally information. Other fields are `matchStats` for matches and `serveSpeed` for points. |
| `datafortennis pricing` | Monthly plans and one-time archive prices. A quote never places an order. |
| `datafortennis sample --json` | A page of three public points with source metadata. Preserve missing timestamps as null. |
| `datafortennis doctor` | Check public discovery, product MCP and the sandbox. Report the first failing step. |
| `datafortennis usage` | Read one HTTP header block from stdin, or print the account usage link when no input is supplied. |
| `datafortennis --help` and `datafortennis --version` | Offline help and the installed version. |

For a specific edition, replace `--name` with `--edition-id` and its value. To continue a page of coverage or sample data, repeat the same filters and add `--cursor` with the returned `nextCursor`. Stop on null. The sample cursor is separate from coverage.

```sh
printf '%s\n' 'RateLimit-Policy: burst;q=10;w=1' 'RateLimit: burst;a=9' | datafortennis usage --json
```

The local header reader accepts up to 16 KiB. Pass only quota and retry fields. It never needs a cookie or access key. An absent value means unknown.

## Use from an agent

Use `--json` for a single JSON result on stdout. Errors go to stderr. Exit codes are 0 for success, 2 for invalid input, 3 for denied access, 4 for rate limits and 5 for service or response failures. Fixed HTTPS destinations, credential-free requests, response limits and a total request deadline keep public discovery separate from private data access.

Read the [agent skill](./skills/datafortennis/SKILL.md) for a selection workflow. Use the [MCP guide](https://datafortennis.com/mcp) for direct tool calls or [API documentation](https://docs.datafortennis.com) for account data.

## Verify the package

```sh
npm test
npm run check:pack
```

Tests use local fixtures. The package check installs the archive in an empty directory, verifies its file list and runs offline commands.

[MIT license](./LICENSE)
