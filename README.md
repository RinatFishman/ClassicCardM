# classicard München

A concept for an under-30 culture card in Munich, modelled on Berlin's ClassicCard. You pay €15 a year for the card, then opera, ballet, theatre and concert tickets cost €12 or less.

This repository has a **website** and a **phone app**. Both list real performances at twelve Munich venues for the next six months, and show each show's public ticket price next to the under-30 price.

> **Concept prototype.** It is not affiliated with ClassicCard Berlin or with any of the venues. Bookings are demos: no ticket is issued and nothing is paid. Programmes and public prices were collected from the venues' websites and ticket shops on 20 December 2026, so check a venue's own page before you go.

## Folders

| Folder | What it holds |
| --- | --- |
| [`website/`](website/) | The website: one HTML page and the listings. It needs no build step. |
| [`app/`](app/) | The phone app for iPhone and Android, built with Expo (React Native). |
| [`data/`](data/) | Each venue's programme and public prices, and the script that builds the listings for the website and the app. |

## Open the website

Double-click `website/index.html`. It opens in your browser and works without an internet connection.

To put it online, upload the `website` folder to any static web host, such as Netlify or GitHub Pages.

## Run the app

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In a terminal, run:
   ```sh
   cd app
   npm install
   npx expo start
   ```
3. Install **Expo Go** on your phone and scan the QR code that appears. To see the app in a browser instead, press `w`.

To publish the app on the App Store and Google Play, see [`app/README.md`](app/README.md).

## Update the listings

```sh
python3 data/build_events.py
```

This rebuilds the listings for the website and the app from the files in `data/raw` and `data/prices`. See [`data/README.md`](data/README.md).

## Prices

| Ticket | Under 30 | Last two hours |
| --- | --- | --- |
| Opera, operetta and ballet | €12 | €10 |
| Theatre and musicals | €10 | €8 |
| Concerts | €8 | €6 |

If half of a show's top public price is lower, the under-30 price is that instead. Free shows stay free. The rules live in `app/src/data.ts` and in the script at the end of `website/index.html`.

## Before you launch

- The name is very close to Berlin's ClassicCard, which is a registered brand. Check it with a lawyer, or ask the Berlin team, before you use it in public.
- No venue has agreed to take part yet.
- Choose a licence if you want other people to be able to reuse the code.
