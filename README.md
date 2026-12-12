# MyBug Watch Face for Garmin Connect IQ

Maintenance version of the [MyBug watch face](https://apps.garmin.com/en-US/apps/ecaacf6b-5f51-4056-ba0a-808633668f42)
originally developed by mfanki. This project has its own app ID and release
history, separate from MyBug V3.

## Reading the watch face

**Look at the upper-left symbol to tell which view you’re seeing.** The
route pins, footprints and stairs mark three views that repeat in order.
All four side fields switch together. The clock stays in the middle.
In the diagram, follow **1**, **2** or **3** in all four groups to see
what appears together.

![MyBug dial with enlarged examples of all four side fields in each of the three views](docs/watch-face/field-guide.png)

[Open the full-size guide](docs/watch-face/field-guide.png) ·
[View 1](#view-1-distance) · [View 2](#view-2-steps) ·
[View 3](#view-3-floors) · [Missing weather](#why-are-the-lower-fields-empty) ·
[Clock options](#clock-and-centre-options)

These are Garmin Connect IQ simulator screenshots of MyBug 3.5.13 on a
fēnix 7X Pro. The no-key examples show the standard build. The populated
examples use sample data and settings, including simulated weather.

In the MyBug settings, **Display-Switch-Speed[sec]** runs from 1 to 9.
The default is 3, usually about three seconds per view while awake.
MyBug counts screen updates, so the rotation slows down in low-power mode.

### What stays in place

| Where to look | What it means |
| --- | --- |
| Top edge | When enabled and supported, the **Move Bar** appears as a long segment and four small circles. It fills as inactivity builds. The separate dot that travels around the rim marks seconds and disappears in low-power mode. |
| **BT** and **AL** | **BT** lights in the detail colour when the phone is connected. **AL** lights when the watch reports at least one alarm. Both labels stay visible when inactive. |
| Envelope | The number counts notifications. An empty outline means zero. |
| Battery | The gauge and percentage show charge remaining. The fill turns red at 20% and dark red at 10%. |
| Centre | The date and local time follow the selected date order and the watch’s clock format. In 12-hour mode a small **a** appears on the left for AM or **p** on the right for PM. |
| Above and below the digital time | By default these are latitude and longitude of the last **Garmin Weather observation**. They can differ from your current position and stay blank until available. |
| Bottom | When weather is available, read from top to bottom for place, temperature with conditions icon, description and **feels** (apparent temperature). The small coloured dot shows [how old the observation is](#reading-the-weather). |

### View 1 (Distance)

| With sample weather | Without an OpenWeather key |
| --- | --- |
| ![Route pins, calories, elevation and wind](docs/watch-face/distance.png) | ![The watch still shows GPS altitude, with no wind on the right](docs/watch-face/distance-no-key.png) |

* **Upper left · Route pins.** Distance covered today, in kilometres or miles.
* **Upper right · cal.** The top number is MyBug’s estimate of active calories.
  The bottom number is the watch’s total for today, including resting calories.
  A dash above **cal** can mean the profile is missing data needed for the estimate.
* **Lower left · Mountain.** Elevation in metres. **API** means the saved
  elevation from Jawg for the weather location. **GPS** means MyBug used the
  watch’s last available altitude. With neither, only the mountain appears.
* **Lower right · Arrow.** The arrow points where the wind is blowing.
  Read the speed above it and the unit below. Wind uses km/h with Celsius
  or mph with Fahrenheit. The **Beaufort** setting shows wind force in **Bft**.

### View 2 (Steps)

| With sample weather | Without an OpenWeather key |
| --- | --- |
| ![Footprints, BMI, sunrise and sunset, and air pressure](docs/watch-face/steps.png) | ![The sun times and pressure are both missing](docs/watch-face/steps-no-key.png) |

* **Upper left · Footprints.** Today’s steps, with a sloping bar showing
  progress towards the daily goal. Below 10,000 steps the lower line is a
  dash. For five-digit totals, add the two lines. **2345** above **10K**
  means [**12,345 steps**](docs/watch-face/steps-10k.png).
* **Upper right · Burger.** Body mass index (BMI) calculated from your
  profile height and weight. The dot changes colour with the BMI range.
  A dash means MyBug couldn’t calculate it.
* **Lower left · Sun.** Sunrise above the sun and sunset below it, in local
  24-hour time. Both times come from OpenWeather.
* **Lower right · Gauge.** Atmospheric pressure at the weather location in
  hectopascals (hPa). The red needle is part of the icon. Read the number
  above it for the measurement.

### View 3 (Floors)

| With sample weather | Without an OpenWeather key |
| --- | --- |
| ![Floors, resting and current heart rates, week and Moon, and humidity](docs/watch-face/floors.png) | ![The Moon and calendar week remain visible without humidity](docs/watch-face/floors-no-key.png) |

* **Upper left · Stairs.** Floors climbed today above the stairs and floors
  descended below. The sloping bar tracks the climbing goal. Dashes mean
  floor counts are unavailable.
* **Upper right · Heart.** Resting heart rate from your profile above the
  heart and current heart rate below, in beats per minute. A missing resting
  value shows a dash. The live reading can be blank when the watch has no
  usable pulse reading.
* **Lower left · Moon.** The top number is the **calendar week**. The symbol
  shows the Moon’s phase, with **F** near full moon and **E** near new moon.
  The date underneath is the **next full moon**, in day.month order.
  For example, **24.12.** means 24 December.
* **Lower right · Droplet.** Relative humidity at the weather location.
  Here **62%** describes moisture in the air. Rain probability appears
  separately in the daily forecast.

### Why are the lower fields empty?

**OpenWeatherMap-Key!** means the OpenWeather key setting is empty. With
no saved weather, the lower right stays blank in all three views. In the
steps view, the lower left is blank too because sunrise and sunset come
from the same weather report. Watch altitude and the Moon can still appear.
Previously saved values may remain visible after a disconnection or key change.

For current weather, enter your own key in **KEY from openweathermap.org**
in MyBug’s settings. The separate **KEY from jawg.io** is optional and
supplies elevation only. Keep both keys private. Check that the phone is
connected, Garmin Weather has a location and Do Not Disturb isn’t pausing
updates. Allow at least one [background update](#weather-and-background-updates).
With a key but no saved report, the face can show **...just a moment...**.
Individual fields can also be blank if the report omitted them.

### Reading the weather

Current and forecast temperatures use the watch’s °C or °F setting.
The coloured dot beside the temperature shows the age of the **observation**,
even when the watch has just downloaded it.

| [Green](docs/watch-face/distance.png) | [Orange](docs/watch-face/weather-orange.png) | [Red](docs/watch-face/weather-red.png) |
| --- | --- | --- |
| Up to 1 hour | Over 1 hour, up to 2 hours | More than 2 hours |

On the short horizontal scale the dot moves left to right within each hour,
stopping at the end after three hours. Long place names and descriptions
scroll while awake and shorten in low-power mode.

<details>
<summary>Daily forecast, 60-minute rain chart and weather alerts</summary>

These examples use simulated forecasts. The [legacy forecast service](#weather-and-background-updates)
has been retired, so these screens can remain unavailable even when current
weather works. Daily and minute forecasts also depend on the watch model.

| Daily forecast | Digital rain chart | Analogue rain chart |
| --- | --- | --- |
| ![Today above the clock and a future day below](docs/watch-face/forecast.png) | ![Hourly rain profile with a wind warning below the clock](docs/watch-face/rain.png) | ![Rain intensity plotted around the hands](docs/watch-face/rain-analogue.png) |

* **Daily forecast.** Above the time are today’s low, high and probability
  of precipitation. **0.2** means about 20%. Below the time, the weekday, low,
  high, conditions icon and probability rotate through the next one to five
  days. [**Forecast paused**](docs/watch-face/forecast-paused.png) means
  the key is missing or requests have been suspended. A countdown estimates
  the next update.
* **Rain.** Both clocks can show the chart with **60 Min-Forecast** enabled,
  an OpenWeather key, a current observation and a minute forecast that
  includes precipitation. Both must be at most one hour old. On the
  digital clock the chart replaces the usual centre
  details and moves the date down. The taller the bar, the heavier the
  precipitation. Ticks are 15 minutes apart and a vertical line marks now.
  On the analogue clock, read clockwise from 12 o’clock. The number by the
  dashed line sets the top of the intensity scale. The setting uses mm/h,
  though the digital chart abbreviates this to **mm**.
* **Weather alert.** A coloured symbol beside the temperature shows the
  hazard, such as a windsock for wind. **!!** is an unrecognised event.
  **(2)** means about two hours until it starts, **−4** means about four
  hours left and **..old..** marks an expired alert. Multiple alerts cycle
  with the views.

</details>

### Clock and centre options

**Clock-Typ** selects a digital clock or an analogue clock with hour and
minute hands and five-minute marks. Both use the same three sets of side
fields. **Design** changes the dividers between fields to lines, dots or
squares. The optional sunset switch swaps the foreground and background
colours outside daylight hours when both sun times are available.

| Analogue clock | Two lines of free text | Heart rate history |
| --- | --- | --- |
| ![Analogue hands, miles, API elevation and Beaufort wind](docs/watch-face/analogue.png) | ![Custom text above and below the digital clock](docs/watch-face/free-text.png) | ![Heart rate graph above the clock with date below](docs/watch-face/history.png) |

**Animation / Coordinates / Forecast** controls the space around the digital
time. Coordinates, free text, daily forecasts and history graphs require
the digital clock. These choices are independent of the three rotating views.

* [**Blank**](docs/watch-face/steps-10k.png) leaves space around the time.
  [**Animation**](docs/watch-face/animation.png) draws decorative
  bars, or arcs on the analogue clock. It can be limited to low-power mode.
* **Coordinates** shows latitude above and longitude below, in [decimal
  degrees](docs/watch-face/decimal.png) or degrees, minutes and seconds (the default).
* **Free text** splits at the first slash. `For example/with 2 lines`
  produces the middle screenshot. An empty setting displays **No text!**
* **Weather-Forecast** shows the daily forecast described above.
* **History** plots one selected measurement above the time and moves the
  date below it. The numbers label the low and high ends of the graph.
  **History-Data-Count** controls the number of samples, with a default of
  180. The duration depends on how often the watch records that measurement.
  Missing sensor data or unsupported features can leave the graph blank
  or show a message.

<details>
<summary>All seven history graphs</summary>

The graph has no unit label. Use the selected history setting to identify
the measurement. Body Battery, oxygen saturation and stress are marked
as experimental in settings. Each link opens a simulator example.

| History | What the graph shows |
| --- | --- |
| [Body Battery](docs/watch-face/history-body-battery.png) | Garmin’s estimate of your energy reserves |
| [Heart rate](docs/watch-face/history.png) | Pulse in beats per minute |
| [Oxygen saturation](docs/watch-face/history-oxygen.png) | Blood oxygen saturation in percent |
| [Stress](docs/watch-face/history-stress.png) | Garmin stress level |
| [Elevation](docs/watch-face/history-elevation.png) | Watch altitude in metres |
| [Temperature](docs/watch-face/history-temperature.png) | Watch sensor temperature in °C |
| [Pressure](docs/watch-face/history-pressure.png) | Watch sensor pressure in hPa |

</details>

<details>
<summary>Do Not Disturb and missing pulse readings</summary>

| Do Not Disturb | Time only | Full face in quiet mode | No pulse in low power |
| --- | --- | --- | --- |
| ![DnD text only](docs/watch-face/dnd.png) | ![Quiet screen with only the clock](docs/watch-face/dnd-time.png) | ![PSSST replaces the feels-like temperature](docs/watch-face/quiet.png) | ![R.I.P. graphic in place of the clock](docs/watch-face/no-pulse.png) |

* **ScreenOff @ DoNotDisturb** is on by default. **ScreenOff-Text** selects
  **DnD** or the time in one of four sizes. Turn **ScreenOff** off to keep
  the dial and show **PSSST...!** in place of the feels-like temperature.
  A separate option pauses background updates during Do Not Disturb.
* **R.I.P. when no Puls** replaces the clock with a tombstone in low-power
  mode when no usable live pulse is available, for example when the watch
  is off your wrist. It displays the profile birth year and the current year.
  Disable this option to keep the clock visible.

</details>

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

* Add a current Body Battery reading alongside the experimental history graph
* Move implementation of OWM to a Barrel, which can be shared between MyTime and MyBug
* Implement OWM API 3.0
* Do device-specific builds, so that memory and features can be optimized for older devices
