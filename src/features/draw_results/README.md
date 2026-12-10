# Draw and reveal

The app footer asks this feature to start a draw or restart. Its session owns the ordered roster snapshot and assignments. The participant-entry roster is shared input; the reveal feature only reads a draw when its snapshot still matches that roster.

| State | Event | Next state |
| --- | --- | --- |
| No draw | Start with at least three participants | Create one in-memory assignment set and open results |
| Draw ready | Leave results | Keep assignments for an unchanged roster; discard the revealed name and timer |
| Draw ready | Roster no longer matches | Results cannot reveal the old draw |
| Draw ready | Restart | Clear assignments and the roster, then return home |
| Any | Reload | No roster, assignments, or revealed name |

The existing [reveal contract](../../../docs/results-reveal.md) limits visibility to one selected person's recipient and two seconds. Locale switches do not rerun the draw. Only app preferences may be persisted, never participant names or assignments. Test via the real router and footer and verify that history cannot recover a restarted draw.
