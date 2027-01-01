# senja folio~

My portfolio, built as a 3D version of my room. It's live at [senjaikuyo.my.id](https://senjaikuyo.my.id).

![A small 3D room with a desk, a laptop, a bookshelf and a garden](docs/kamar.jpg)

Almost everything reacts when you hover over it or click it, and nothing tells you so on purpose. The laptop on the desk works: it has my projects, a camera for taking pictures of the room, music, GitHub activity, a terminal, notes and comments. You can press the keys of the little keyboard one by one with your mouse, or just type.

![The laptop screen inside the room](docs/laptop.jpg)

## Music

"2:23 AM" plays in the background from the moment you press Start. The other two songs are in the Music app on the laptop.

| Song | By | From | Source |
| --- | --- | --- | --- |
| 2:23 AM | しゃろう (Sharou) | | [YouTube](https://youtu.be/slt_Bav8nsQ), [OpenTracks](https://opentracks.com/en/bgm/detail/13494) |
| Color Your Night | Lotus Juice, Azumi Takahashi, ATLUS Sound Team | Persona 3 Reload | [YouTube](https://youtu.be/j9Sn1nFGQQ8) |
| Mice on Venus | C418 | Minecraft Volume Alpha | [YouTube](https://youtu.be/DZ47H84Bc_Q) |

The songs belong to their artists.

- "2:23 AM" is [free to use on websites](https://opentracks.com/en/help/articles/license-usage/), but its [license](https://opentracks.com/en/help/articles/license/) does not allow handing it out as an audio file. That is why it is not in this repo. To add it, download Track 2 from OpenTracks and run `BL -b --factory-startup -P alat-lagu.py -- song.mp3`, where `BL` is `blender` 5.3.
- The other two play through YouTube's own player. It loads only when you pick one of them, and YouTube asks for it to stay visible while it plays.

## How it works

- Three.js draws the room in the visitor's browser. The server only sends static files.
- The model comes from a Python script for Blender (`blender/porto.py`). Light and shadows are baked into textures first, so the browser doesn't have to work them out.
- `index.html` shows the Start screen right away. The room loads behind it with 2048 textures. The 4096 ones and the night textures follow later.
- The room is only redrawn when something moves.
- GitHub activity is fetched by the server every 6 hours with `deploy/github.sh`. To refresh the local copy, run `npm run github`.
- Comments use [giscus](https://giscus.app) and live in this repo's [Discussions](https://github.com/senjaikuyo/3d-room-porto/discussions).

The style is inspired by [Sooah's Room Folio](https://www.sooahs-room-folio.com/). The model and the code are my own. The fonts are [Cherry Bomb One](https://fonts.google.com/specimen/Cherry+Bomb+One) and [Mali](https://fonts.google.com/specimen/Mali).

## Running it

    npm install
    npm run dev        # while changing the code
    npm run build      # the result goes to dist/
    npm test           # needs Microsoft Edge. Every file in tests/ also runs on its own

Names and comments in the code are in Indonesian.

- Text: `src/isi.json`
- Songs: `LAGU` in `src/musik.js`
- How each object reacts: `DAFTAR` in `src/sentuh.js`. How strong the bounce is: the `jelly` function
- Apps on the laptop: `ISI` in `src/os.js`
- Photos on the laptop screen: put 3 to 6 landscape photos in `foto-layar/`, then run `npm run foto`
- Project pictures: put them in `foto-karya/` named after the project (`inside-co.png`), then run the same command

## Changing the model or the light

Run these in order, after `npm install` (the wooden sign uses the font from `node_modules`). `BL` is `blender` 5.3 and `X` is a temporary folder.

    python blender/motif.py blender/motif        # needs Pillow
    BL -b --factory-startup -P blender/porto.py -- "$PWD/blender/porto.blend" "$PWD/blender/motif"   # full paths
    BL -b --factory-startup blender/porto.blend -P blender/poros.py -- X/benda.json
    BL -b --factory-startup blender/porto.blend -P blender/bake.py -- X siang 96 112 192
    BL -b --factory-startup blender/porto.blend -P blender/bake.py -- X malam 96 112 192
    BL -b --factory-startup blender/porto.blend -P blender/bake.py -- X kosong 96 96 48 kamar,meja 2048   # the empty room, for the entrance
    BL -b --factory-startup -P blender/olah.py -- X X kamar-siang meja-siang latar-siang kamar-malam meja-malam latar-malam kamar-kosong meja-kosong
    node alat-model.mjs X/mentah-siang.glb       # kamar.bin (gzip) and kamar.glb (fallback)
    node alat-tekstur.mjs X                      # AVIF, and WebP for older browsers

## Deploying

    npm run deploy          # build, send it as a new release, then switch to it
    npm run deploy:mundur   # go back to the previous release
    ALAMAT=https://senjaikuyo.my.id node tests/mulai.mjs   # test the live site

Write the server address in `deploy/tujuan.txt` (not in Git). The container settings are in `deploy/`.
