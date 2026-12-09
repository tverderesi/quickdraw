# Participant entry

The home page renders this feature's provider, form, and list. The controller
owns the draft and duplicate feedback; shared session state holds the ordered
roster used by participant entry and the draw. No API or new persistence.

- Empty draft: submit disabled; forcing a submit is a no-op.
- Non-empty, unique draft: append the exact entered name, clear and refocus.
- Exact duplicate: keep the original roster, clear and refocus, show a
  localized alert for five seconds from the latest duplicate. Leaving entry
  clears transient state; the footer's restart still clears the roster.

Run the form tests and the home route test for interactions and locale parity.
