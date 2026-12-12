# MyBug Watch Face for Garmin ConnectIQ

Maintenance version of the [MyBug watch face](https://apps.garmin.com/en-US/apps/ecaacf6b-5f51-4056-ba0a-808633668f42)
originally developed by mfanki. This project has its own app ID and release
history, separate from MyBug V3.

## Testing on a fenix 7X Pro

The GitHub prerelease includes a sideload build for the fēnix 7X Pro
(`fenix7xpro`, part `006-B4376-00`). You can test it without a local SDK.

1. Download the `.prg`, its `.prg.debug.xml` and `SHA256SUMS` from the
   **same prerelease**. Verify them together with `sha256sum -c SHA256SUMS`.
2. Connect the watch by USB and copy only the `.prg` to `GARMIN/APPS`.
   Keep the original file name. Safely disconnect and select **MyBug**
   from the watch face menu. Keep the XML off the watch.
3. Check wake, sleep, Do Not Disturb, phone disconnection and reconnection.
   Note any delays and battery change over a typical day. The test binary
   contains no service credentials. Weather features requiring a key may
   be unavailable when sideloaded.
4. After a crash, save `GARMIN/APPS/LOGS/CIQ_LOG.YML` and `CIQ_LOG.BAK`
   promptly if present. Share the MyBug entries privately, the release tag,
   installation method (USB or store), time and what happened. Exclude
   unrelated apps, personal data and credentials. Retain the stack, app name,
   part number, firmware, filename and store version.

For USB crashes use that exact PRG's companion XML. For a store crash use
the matching signed `.iq` archive's `<part-number>/debug.xml` (for this
model, `006-B4376-00/debug.xml`). A rebuild can change the addresses.
The `.iq` is for the developer to upload manually after testing. A release
candidate uses the numeric version inside Garmin, e.g. `3.5.13` for
`v3.5.13-rc.1`. Record which candidate was uploaded.

## Weather and background updates

With a weather or elevation key configured, MyBug requests a background
update every five minutes. The first update may take a full interval.
If the phone is disconnected or a request fails, the watch face can still
display the time and previously saved observations.

Current conditions use OpenWeather's [current weather endpoint](https://openweathermap.org/current).
Daily forecasts, minute-by-minute rain and alerts still target One Call 2.5,
which [OpenWeather retired in June 2024](https://openweathermap.org/one-call-transfer).
After an access denial or a missing endpoint (HTTP 401, 403, 404 or 410),
the watch skips One Call requests for a day or until the weather key changes.
Current conditions can still refresh. The
[One Call 3.0 service](https://openweathermap.org/api/one-call-3) requires
a separate subscription and may incur charges.

## Local checks

Run `node --test tests/*.test.cjs` from the project root. The tests use
synthetic inputs and adapt a subset of Monkey C syntax for Node.js. They
make no network requests. Use the Garmin SDK and simulator to verify builds,
rendering, background timing and memory use on each target.

## GitHub builds and releases

[Connect IQ workflow](https://github.com/holubp/Connect-IQ-MyBug/actions/workflows/connect-iq.yml)
runs on pushes, pull requests and manual dispatch. CI uses a temporary key. It
checks packaging, source maps and XML, runs the Node.js regression suite,
exports every hardware variant in the manifest, and runs Monkey C tests in
the simulator on fenix7s, fenix7, fenix7x and fenix7xpro. The SDK and device archive are
pinned by checksum in `ci/sdk.sh`. Update both pins deliberately when adding
devices or changing SDK versions.

### One-time signing setup

Use the **original unencrypted DER developer key** for the existing MyBug
listing. Keep a backup outside GitHub. From a trusted shell with GitHub CLI
authenticated, set the environment secret without printing its value.

```sh
base64 < /path/to/developer_key.der | tr -d '\r\n' | gh secret set CIQ_DEVELOPER_KEY_BASE64 --env garmin-release --repo holubp/Connect-IQ-MyBug
```

The `garmin-release` environment restricts deployments to version tags and
requires owner approval. Review the tagged commit, especially its workflow
and build scripts, before approving. No Garmin password is needed in CI.

### Publish a version

Choose an unused `vMAJOR.MINOR.PATCH` tag on a verified commit on `main`
and check the version against the live MyBug listing. Append `-rc.1`,
`-rc.2`, etc. for a GitHub prerelease with a 7X Pro test binary and symbols.

1. Push the tag and open its Actions run. Check the simulator screenshot
   before approving the `garmin-release` deployment. CI applies the numeric
   version to the runner checkout and builds the approved store package.
2. Download the matching `.iq` and `.iq.sha256` files from
   [GitHub Releases](https://github.com/holubp/Connect-IQ-MyBug/releases).
   Run `sha256sum -c MyBug-<version>.iq.sha256` with the actual file name.
3. When ready, upload the unchanged `.iq` to the existing MyBug listing in
   the [Garmin developer dashboard](https://apps-developer.garmin.com/developer/dashboard).
   Store submission is manual. A manual Actions run only runs checks.

If signing fails, fix the environment secret and re-run the failed jobs
on the original tag. The workflow does not overwrite existing releases.

## Dev Roadmap (Share also with MyTime)

* Add support for displaying body battery
* Move implementation of OWM to a Barrel, which can be shared between MyTime and MyBug
* Implement OWM API 3.0
* Do device-specific builds, so that memory and features can be optimized for older devices
