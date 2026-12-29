# Dark mode test on pm (BRA-6)

Nine suggestions from <https://x.com/the_luckforest/status/2137458402729009357>, tried on pm's Mac app. Only the color changes are in the tokens (`apps.pm.theme`, dark only). The rest were temporary code in a throwaway copy and are not in any package yet.

| # | Suggestion | What was tried | Where it would go |
|---|---|---|---|
| 1 | Tint the black | Teal-tinted neutrals | tokens (in) |
| 2 | Closer things are lighter | Card and popover lighter than the page; floating windows use `popover` | tokens (in); `floatingCard` and pm's next-task card |
| 3 | Dim the sidebar | Already darker than the page | nothing |
| 4 | Soften colors | Softer teal, green, red, amber | tokens (in) |
| 5 | About 90% white | `#e1e7e6` text | tokens (in) |
| 6 | Thinner text | Row titles regular instead of medium | `BrandFont` |
| 7 | Dim bright images | Not tried: the demo data shows no pictures on these screens | pm's `RemotePicture`; web CSS |
| 8 | Light top edge | Next-task card and floating windows | SeferUI and `@seferdesign/ui` |
| 9 | Color from the content | The client's color behind the client page's header | pm |

The web app gets 1, 4 and 5 and the colors for 2 from the same tokens; its cards and dialogs draw on `background`, so they need `bg-card` and `bg-popover` to show 2.
