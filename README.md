<p align="center"><img src="public/apple-touch-icon.png" width="74" alt="Stardust star and orbit"></p>
<h1 align="center">Stardust</h1>
<p align="center"><em>Some people feel like a whole universe.</em></p>
<p align="center"><a href="https://stardust-sr.vercel.app">Open the studio</a> · <a href="#run-locally">Run locally</a> · <a href="LICENSE">MIT</a></p>

![Stardust studio with a spiral galaxy and photo picker](docs/studio.jpg)

You know that one photo you always pause on when you’re scrolling through your gallery? The one where they’re laughing halfway through a sentence?

I made Stardust for that photo.

It starts with their name. A few letters gather into a heart, drift through a galaxy and bloom into a rose. Then, slowly, you can see their smile. Look closely and every little piece of the portrait is a letter from their name.

<p align="center">
  <img width="24%" src="docs/name.jpg" alt="Mira spelled out">
  <img width="24%" src="docs/heart.jpg" alt="Heart of particles">
  <img width="24%" src="docs/galaxy.jpg" alt="Spiral galaxy">
  <img width="24%" src="docs/rose.jpg" alt="A rose in starlight">
</p>

<p align="center"><em>“I had a whole universe to choose from. I still picked you.”</em></p>

![A hand pulls one satin tail until the bow slips free](docs/ribbon.png)

### For the person you just thought of

Type their name, pick that photo and keep their smile near the centre. Preview it once, then send the short link. The ribbon opens automatically. Anyone you forward it to can watch. For a little mystery, tick **Require a secret code** before creating the gift and send the code separately.

If the two of you have a song, find the line they’d recognise in a heartbeat. The clip starts when the portrait appears. Save the full sequence or just the portrait, with or without the name. Keep the tab active while it records. The browser chooses MP4 or WebM. The WebCodecs path renders 1080 × 1920 at 30 frames per second. Devices using live recording depend on browser and hardware performance.

**Find the right frame.** Use a photo or choose **Use camera & scan face**. Camera guidance checks framing on your device. Capture a still when you’re ready. Closing the camera or leaving the tab stops its stream. If camera permission is off, upload a picture instead.

**Full face or eyes only?** The eye view opens like a curved aperture. Check the highlighted strip, adjust its position and width, then use the five letter densities to balance readability and detail. Every style has a transition preview. The eyes-only link blacks out the area outside the selected strip before encryption.

**Make it move.** Choose Animated to see the suggested hair area in mint and the eyelids in gold. Brush or erase the breeze, then drag from the pin of a jhumka to its lower corner. Choose **Preview transition** to see the result before making a gift. The letters stay in place while the colours behind them move.

**Keep their expression.** Turn off blinking for glasses or a poor fit. For group shots, use **Keep the whole photo in frame**. If the browser cannot find a single clear face, it skips automatic motion. You can still brush hair by hand.

The browser downloads MediaPipe Tasks Vision from jsDelivr and models from Google for camera guidance and Animated mode. Detection runs locally. Encrypted gifts include the selected movement areas and eye contours so playback does not need to run detection again.


**Pick a soundtrack.** Try Shaam, Purani Yaadein or Nachde, or load a song of your own. Drag the waveform to hear a different passage. For silence, leave the music empty and turn off the opening chimes.

**Send the film.** Share with your loved ones prepares a video and a short support message. Some apps drop captions when accepting a file. Copy message keeps the links handy.

<details>
<summary><strong>What travels with the link?</strong></summary>


The studio samples a 432 × 540 frame into a grid of letters at your preferred density. Creating a link stores an encrypted copy of the crop, name and settings. The opening key stays in the URL fragment for automatic gifts. Locked gifts use the code instead. Keep the whole link private. Anyone with the link can forward it, and a locked code includes the name.

Uploads of personal music stay on your device. Share the actual film to include that audio. Gift links carry the selection for built-in music. There is no automatic expiry or remote delete button.

</details>

### Run locally

From the repository root, run

```sh
python -m http.server 8000 --directory public
```

Open [localhost:8000](http://localhost:8000). The studio uses Canvas 2D, Web Audio, Web Crypto and MediaRecorder. Use HTTPS when hosting it elsewhere.

### Inside the project

| Path | What lives there |
| --- | --- |
| [public/app.js](public/app.js) | Particle paths, letter sampling, audio timing, gift links and recording |
| [public/export.js](public/export.js) | Frame-by-frame WebM encoding and audio packaging |
| [public/index.html](public/index.html) | Studio, opening curtain, ribbon and player controls |
| [public/favicon.svg](public/favicon.svg) | Original star and orbit mark |
| [docs](docs) | Studio screenshot and frames from the animation |

Run `npm ci`, `npm audit` and `node --test` to check the static release. To deploy on Vercel, import the repository as a static project with the root unchanged. [vercel.json](vercel.json) selects the public directory. The hosted studio routes gift storage to the Stardust worker. For your own deployment, bind a private R2 bucket as BUCKET, route /api/gifts/* to the handler in [server/gifts.mjs](server/gifts.mjs), and update the upstream in api/gift.mjs. If the store is unavailable the Vercel function can issue a temporary link via regional runtime cache for up to seven days. These links can expire earlier on eviction. Static-only local previews can render and save films without storing a link.

Code and original artwork are available under the [MIT license](LICENSE). [Playfair Display](public/OFL.txt) retains its SIL Open Font License. The music is excluded from the MIT license. Please use photos and songs you have permission to share.

Made with ❤️ ~ SR
