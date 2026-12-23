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

Type their name, pick that photo and keep their smile near the centre. Preview it once, then send them the link. Save the secret code for a second message. Keep the entire link, including the part after the hash. Anyone with both can open the gift.

If the two of you have a song, find the line they’d recognise in a heartbeat. The clip starts when the portrait appears. Save the full sequence or just the portrait, with or without the name. Keep the tab active while it records. The browser chooses MP4 or WebM. The WebCodecs path renders 1080 × 1920 at 30 frames per second. Devices using live recording depend on browser and hardware performance.

**Make it move.** Choose Colour or Black & White, then Simple 3D or Animated. Drag the circles over the pupils for blinks. The breeze moves dark outer letters, so a close-up with a simple background works best. Both effects use local image estimates and work without a song.

**Pick a soundtrack.** Try Shaam, Purani Yaadein or Nachde, or load a song of your own. Drag the waveform to hear a different passage. For silence, leave the music empty and turn off the opening chimes.

**Send the film.** Share with your loved ones prepares a video and a short support message. Some apps drop captions when accepting a file. Copy message keeps the links handy.

<details>
<summary><strong>What travels with the link?</strong></summary>


The browser crops the photo to 96 × 120 pixels and encrypts it together with the name. The result lives in the URL fragment. The original photo and uploaded music stay on your device. Links remember the look, eye positions, opening chimes and any built-in instrumental you picked. To include your own song, share the film itself. The name is visible in the secret code. There is no account, recovery service or remote delete button.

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

Run `node --test` to check the static release. To deploy on Vercel, import the repository as a static project with the root unchanged. [vercel.json](vercel.json) selects the public directory. No build step or environment variables are needed.

Code and original artwork are available under the [MIT license](LICENSE). [Playfair Display](public/OFL.txt) retains its SIL Open Font License. The music is excluded from the MIT license. Please use photos and songs you have permission to share.

Made with ❤️ ~ SR
