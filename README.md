# Leonilo's birthday website

An invitation page with a video greeting form. Built with React and Vite.
The countdown, the "60", the ticket, the photo gallery and the stage lights use components from [React Bits](https://reactbits.dev), licensed in `src/components/react-bits/LICENSE.md`. The stage curtain (`src/components/Curtain.jsx`) is a WebGL shader written for this site.

## Run it

```
npm install
npm run dev
```

## Fill in the details

Everything is in `src/config.js`: start time, age, video deadline, footer credit, and an optional contact name and Messenger link.

## Save replies to a Google Sheet

1. Open [sheets.new](https://sheets.new) and name the sheet, for example "Birthday guests".
2. Choose **Extensions > Apps Script**. Delete what's there, paste in everything from `google-sheet/Code.gs`, and save.
3. Choose **Deploy > New deployment**, then pick **Web app** as the type.
4. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy. Google will ask you to allow the script to use your sheets.
5. Copy the **Web app URL**, which ends in `/exec`, into `guestListUrl` in `src/config.js`.

Replies appear in a tab called "Guests". The website can add replies and read the total and the places, but never the names.

After changing the script, choose **Deploy > Manage deployments**, edit the deployment and pick **New version**, so the address stays the same. Keep the sheet itself private, or share it only with family.

## Turn on video uploads

1. Create a free account at cloudinary.com.
2. Copy your **cloud name** from the dashboard into `cloudinaryCloudName`.
3. In the settings, add an **upload preset** and set its signing mode to **Unsigned**.
4. In that preset, allow only the formats `mp4, mov, webm, 3gp, mkv, m4v`.
5. Copy the preset's name into `cloudinaryUploadPreset`.
6. Send a test video, and check that it appears in your Media Library.

Never put your Cloudinary **API secret** in this project. The site doesn't need it.

The preset name is visible to anyone who opens the site's code, so turn the preset off after the party.

## Before you share the link

- Put the site's public address in `.env` as `VITE_SITE_URL`, then build again. Facebook and Messenger need it for the preview picture.
- Open the link from inside Messenger on a real phone and send a test video.

`npm run build` puts the finished site in `dist`.
