# Christmas 2026 closed beta readiness

Assessment date: 2026-12-15. Intended beta date: 2026-12-25. **Current decision: NO-GO for a wider closed beta.** This is a provisional gate, not a prediction about 2026-12-25.

| Minimum launch criterion | Current evidence | Gate |
| --- | --- | --- |
| No known exploitable critical issue in enabled flows | `cross-spawn` critical patched; one Astro AVIF build-time critical remains, with preview/CI input exposure unverified | Open |
| No known cross-family data leak | Two fictitious cross-family tests pass, including direct IDs; real R2, direct attachments and races remain untested | Open |
| Registration, invites, revocation and recovery work end to end | One mocked browser account-transition test passes; temporary real Access rule removal and restoration confirmed by API, but no PIN arrived in either browser attempt; full invitation and login journey remain | Open |
| Three independent families complete core tasks | Not measured | Open |
| Activation ≥80% and essential-task completion ≥90% | No real participant denominator or results | Open |
| Load test without blocking degradation | Not run | Open |
| Revocation, recovery, support and restore mechanisms | Suspended invitee Access sync fix deployed; real Access policy edit and restoration confirmed, but browser outcome inconclusive and active-session/API revocation plus full drill remain | Open |
| Public SEO and private staging separation | Public home and Spanish home serve reciprocal canonical/hreflang; robots and sitemap return 200; anonymous staging request redirects to Access; complete crawl and alternate Pages URLs unverified | Open |

## Decision checkpoints

- **2026-12-15:** dependency exposure, legacy deployment, authorization and invitation/Access findings resolved or explicitly risk-assessed.
- **2026-12-18:** fictitious end-to-end suite, three-family pilot and controlled load results recorded.
- **2026-12-21:** decide whether a 2026-12-25 beta remains viable. Freeze new features.
- **2026-12-24:** review regressions, backup/rollback drill, participant instructions and support route.

If any P0 gate remains open, defer expansion rather than labeling implementation as validation. Keep staging access limited; a closed beta is not public availability.

See [AUDIT.md](AUDIT.md), [BETA-BLOCKERS.md](BETA-BLOCKERS.md), and [TEST-RESULTS.md](TEST-RESULTS.md) for evidence and tasks.
