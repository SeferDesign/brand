# Dark mode test on pm (BRA-6)

Nine suggestions from <https://x.com/the_luckforest/status/2137458402729009357>, tried on pm's Mac app. Kept: 1, 2, 4, 5 and 8. The slate neutrals and softer white are the base roles, so every app has them, as are the lighter surfaces in the shared controls. The softer accent and status colors and the lit edge (`edge-highlight`) are pm's only (`apps.pm.theme`). All are dark only.

| # | Suggestion | What was tried | Where it would go |
|---|---|---|---|
| 1 | Tint the black | A faint cool slate, not tied to any accent | tokens (in) |
| 2 | Closer things are lighter | Cards and popups lighter than the page | `Card`, `Dialog`, menus, `floatingCard`, `raisedCard` (in) |
| 3 | Dim the sidebar | Already darker than the page | nothing |
| 4 | Soften colors | Softer teal, green, red, amber | tokens (in) |
| 5 | About 90% white | `#e1e7e6` text | tokens (in) |
| 6 | Thinner text | Row titles regular instead of medium | not kept |
| 7 | Dim bright images | Not tried: the demo data shows no pictures on these screens | pm's `RemotePicture`; web CSS |
| 8 | Light top edge | Cards and popups | the same controls (in) |
| 9 | Color from the content | The client's color behind the client page's header | not kept |

At the next brand release pm's own next-task card takes `.raisedCard()` on Apple and `bg-card` with the same inset shadow on the web (or `Card`), and the web description field (`MarkdownField`, compact) takes `bg-transparent` so it does not show as a dark box in a dialog.
