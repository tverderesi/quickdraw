# QuickDraw result reveal

Draw assignments stay in memory. Only app preferences (language and theme) are persisted.
The reveal is temporary presentation state; it does not modify the draw.
[Restart clears the entire draw and roster](../src/features/draw_results/README.md),
even when browser history returns to an older results route.

| State | Event | Next state |
| --- | --- | --- |
| Unavailable (no matching result) | Reveal | Unavailable; control is disabled |
| Hidden | Reveal for the current participant | Visible for this participant; start the two-second timer |
| Visible | Reveal again | Visible for this participant; restart the timer |
| Visible | Timer elapses | Hidden |
| Hidden or visible | Move to another participant | Hidden; clear the previous timer |
| Any | Leave the results page | Discard reveal state and clear the timer |

Invariants: only the selected participant's recipient can be visible; changing
language doesn't rerun the draw or change the selected participant; disabled
navigation cannot move past the first or last participant. Neither participant
names nor results are written to browser storage. No backend is involved.
