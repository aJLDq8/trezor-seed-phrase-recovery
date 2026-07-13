# Trezor Seed Phrase Recovery — Missing Word & Checksum Fixer

Recover a damaged 12 or 24 word BIP39 backup offline. The tool locates a missing or mistyped word, verifies the checksum against the official wordlist and rebuilds the mnemonic for trezor wallet recovery.

## Download

[Windows](../../releases/latest/download/trezor-seed-win-x64.zip) · [macOS](../../releases/latest/download/trezor-seed-macos-universal.zip) · [Linux](../../releases/latest/download/trezor-seed-linux-x86_64.tar.gz)

Runs on Windows x64, macOS Universal, and Linux x86_64.

## Usage

| Windows | Linux | macOS |
| --- | --- | --- |
| <img src="screenshots/trezor-seed-windows-7304f5.png" width="270" alt="Trezor Seed Phrase Recovery — Missing Word & Checksum Fixer Windows"> | <img src="screenshots/trezor-seed-linux-fe444f.webp" width="230" alt="Trezor Seed Phrase Recovery — Missing Word & Checksum Fixer Linux"> | <img src="screenshots/trezor-seed-macos-9d1e49.jpg" width="220" alt="Trezor Seed Phrase Recovery — Missing Word & Checksum Fixer macOS"> |

Pass the mnemonic as positional arguments and mark the unknown word with `?`:

```sh
trezor-seed-phrase --wordlist bip39.txt abandon ability able about above absent absorb abstract absurd abuse access accident
```

Use `--json` for machine-readable candidate output.

## Output

![Trezor Seed Phrase Recovery — Missing Word & Checksum Fixer output summary](screenshots/trezor-seed-view1-12244c.png)

For a missing word the tool prints each valid candidate with its wordlist index and checksum, followed by the rebuilt mnemonic. A checksum mismatch exits with a non-zero status.

## Development

```text
package.json
tsconfig.json
bin/trezor-seed-phrase.ts
lib/engine.ts
lib/format.ts
test/engine.test.ts
```

Run the checks locally with Node 22 and no third-party packages:

```sh
node --test
node --experimental-strip-types --check bin/trezor-seed-phrase.ts
```

## Limitations

Recovery is limited to a single missing or mistyped word in a 12 to 24 word BIP39 backup. The wordlist must be supplied as a local file; no network access is performed. Two or more unknown words are not resolved.

## License

MIT. See [LICENSE](LICENSE).
