# Kestrel exploit check

A GitHub Action that runs [Kestrel](https://enclaus.dev)'s exploit search on the Solidity contracts
changed in a pull request. Kestrel sets up each contract on a fresh local chain, writes candidate
exploits, runs each, and reports a finding **only when an exploit actually makes the contract break**.
It runs entirely on your own CI runner, so your code never leaves it.

## Usage

Add `.github/workflows/kestrel.yml`:

```yaml
name: Kestrel
on:
  pull_request:
    paths: ["**/*.sol"]
permissions:
  contents: read
jobs:
  kestrel:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # needed to diff the changed files
      - uses: enclaus/kestrel-action@v0
        # with:
        #   fail-on-find: "true"   # block the PR when an exploit is found (default: advisory)
        #   show-exploit: "true"   # private repos only, since CI logs can be public
```

The check summary shows, per changed contract: **exploit found**, **none found**, or **could not
check**.

## Inputs

| Input | Default | What it does |
| --- | --- | --- |
| `fail-on-find` | `false` | Fail the check when an exploit is found. Default is advisory: it reports but does not block the PR. |
| `show-exploit` | `false` | Include the exploit source in the summary. Private repos only, since CI logs can be public. |

## What it does not say

- It is **not an audit**. Kestrel tries a fixed set of attacks; other bugs, and other ways to break a
  contract, may exist.
- **"None found" is not proof the contract is safe.**
- Only contracts Kestrel can deploy on a fresh chain are checked. A contract behind a proxy, or one
  that needs an oracle or other contracts, is reported **could not check**, not safe.
- The exploit is **withheld from the log by default**, because CI logs can be public. Run Kestrel
  locally, or set `show-exploit: true` on a private repo, to see it.

## Safety

- Uses `pull_request` (not `pull_request_target`) and needs no secrets.
- No telemetry. Nothing about your code is sent anywhere.

Works on any EVM chain's Solidity, not only one network. The scanner is the npm package
[`@enclaus/scan`](https://www.npmjs.com/package/@enclaus/scan); this repository is the Action wrapper.
MIT.
