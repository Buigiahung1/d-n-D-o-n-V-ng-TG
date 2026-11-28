# Daily XAU/USD input contract

No raw CSV was present at inventory on 2026-11-28. Missing years: **2020, 2021,
2022, 2023, 2024, 2025, 2026**. Do not use COMEX, SJC, monthly averages or a live
quote to fill these files. Raw/clean data and model files are ignored by Git.

Verified source pages:
- https://metalcharts.org/xauusd-historical-data
- https://metalcharts.org/xauusd-historical-data/2020 (annual CSV link exists)
- https://metalcharts.org/terms (sections 5 and 6)

The historical page identifies USD/troy oz, close-date labels, recent bars ending
20:00 UTC, and daily weekends omitted. These statements do **not** establish a
constant historical cutoff or exact publication latency. The terms prohibit
automated access and redistribution/commercial exploitation without permission.
No scraper/downloader is included; no provider data was downloaded or redistributed.
Obtain permitted CSV exports and historical timestamp/calendar confirmation from
the provider. Public launch requires a suitable data license. Credit: MetalCharts.

Copy permitted immutable exports into `data/raw/`. Supply a manifest modeled on
`manifest.example.json`, with one entry per actual input. The cleaner checks each
input's SHA-256 before reading, rejects future/unclosed/unavailable sessions, and
writes versioned output without modifying raw. Daily gaps and >10% close moves
are review flags, never forward-filled. Weekday gap reporting is diagnostic only,
not an authoritative holiday calendar. Conflicting dates quarantine **all** rows
on that date. Identical duplicates collapse to one. Bad records are preserved as
file/line/reason in the private report. A research snapshot may be created with
explicit unverified assumptions, but it is never approved for live inference.

`close_time` is local time in the specified IANA timezone; `date` is the session
close date. `publication_lag_minutes` adds a conservative assumed availability
delay. Changing either changes dataset version. For sources with historical
cutoff changes, provide a per-date `session_times` mapping of `closed_at` and
`available_at`, plus documentary evidence, rather than assuming a fixed cutoff.

No example prices are included. Example manifest values are assumptions only.
