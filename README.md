# MyBug Watch Face for Garmin ConnectIQ

Mintenance version of MyBug Gamin watch face originally developed by mfanki.

## GitHub builds and releases

[Connect IQ workflow](https://github.com/holubp/Connect-IQ-MyBug/actions/workflows/connect-iq.yml)
runs on pushes, pull requests and manual dispatch. CI uses a temporary key. It
checks packaging and XML, runs the Node.js regression suite when present,
exports every hardware variant in the manifest, and runs Monkey C tests in
the simulator on fenix7s, fenix7 and fenix7x. The SDK and device archive are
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

Choose an unused `vMAJOR.MINOR.PATCH` tag on a verified commit on `main`.
For example, to release the latest pushed main commit from Termux, run

```sh
git fetch origin main
git tag v3.5.12 origin/main
git push origin refs/tags/v3.5.12
```

1. Open the Actions run for the tag. After tests pass, approve the
   `garmin-release` deployment. The workflow applies the tag version to the
   manifest and all settings labels in the runner checkout only.
2. Download `MyBug-3.5.12.iq` and its SHA-256 file from
   [GitHub Releases](https://github.com/holubp/Connect-IQ-MyBug/releases).
   Verify with `sha256sum -c MyBug-3.5.12.iq.sha256`.
3. Upload the unchanged `.iq` to the existing MyBug listing in the
   [Garmin developer dashboard](https://apps-developer.garmin.com/developer/dashboard).
   Store submission is manual. A manual Actions run only runs checks.

If signing fails, fix the environment secret and re-run the failed jobs
on the original tag. The workflow does not overwrite existing releases.

## Dev Roadmap (Share also with MyTime)

* Add support for displaying body battery
* Move implementation of OWM to a Barrel, which can be shared between MyTime and MyBug
* Implement OWM API 3.0
* Do device-specific builds, so that memory and features can be optimized for older devices
