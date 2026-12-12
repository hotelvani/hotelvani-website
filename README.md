# Hotel Vani website

Static website for **hotelvani.in**, served by Cloudflare Workers from the `public/` folder.

## Branches
- `dev`: all changes go here first. Cloudflare builds a preview link for every push.
- `main`: production. Changes arrive only through a pull request from `dev`.

## Everyday edits

| What | File |
|---|---|
| Room names, rates, descriptions | `public/data/rooms.json` (set `"rate": 2500` to show a price; `null` shows "Rates on request") |
| Restaurant menu | `public/data/menu.json` |
| WhatsApp number, phone, email used by buttons | top of `public/assets/js/main.js` |
| Photos and logo | `public/images/` (see `images/README.txt` for file names; logo is `logo-vani.png`) |
| Colours and fonts | `public/assets/css/style.css` (top of file) |

### Menu item format
```json
{ "name": "Kerala Chicken Curry", "description": "Slow-cooked in coconut and spices", "price": 220, "veg": false, "signature": true }
```
Add items inside a category's `"items": [ ... ]` list, separated by commas. Empty categories are hidden. Items with `"signature": true` (up to 4) also appear on the home page.

## Old links
`public/_redirects` sends the old site's page addresses (e.g. `/restarant.html`, `/tariff.html`) to the new pages, so Google links keep working.
