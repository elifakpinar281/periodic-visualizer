# Periodic Visualizer
**[Open the website](https://periodicvisualizer.com)**

<a href="https://threejsresources.com/showcase/periodic-visualizer?ref=badge">
  <img src="https://threejsresources.com/badge/top-pick.svg?theme=ink" alt="Top Pick by Three.js Resources" height="46">
</a>

Periodic Visualizer is an interactive 3D periodic table that runs in the browser. It shows all 118 elements in a chemistry laboratory. You can pick up an element, look at it from all sides and learn how it behaves.
I built this project because I believe that visual experiences make complex concepts easier to understand.

![The periodic table on the wall of an old chemistry laboratory](public/previews/table.jpg)

## What you can do

- Hit, burn or heat a sample and see how it reacts.
- Zoom into the crystal structure and push the atoms with your cursor.
- Explore the electron cloud and look at each orbital separately.
- Choose an isotope and watch how it decays.
- Compare the light spectra of 28 elements.
- Combine elements to form 42 different molecules, crystals and alloys.
- Colour the table by properties such as density, melting point or year of discovery.
- Read about the discovery, the origin and the use of every element.

| Bismuth crystals | The electron cloud of gold | The light spectrum of neon |
| --- | --- | --- |
| ![Colourful bismuth crystals next to a sheet of paper with facts](docs/bismuth.png) | ![A cloud of dots that shows where the electrons of gold could be found](docs/electrons.png) | ![A glowing neon tube with coloured spectral lines above it](docs/spectrum.png) |

## How to use it

Click an element on the wall to pick it up. Drag the sample to turn it and scroll through the sheets of paper to read more. You can also use the arrow keys to move to the next element and the Escape key to return to the table.

## How to run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or a newer version. Open a terminal in the project folder and run these commands.

```bash
npm install
npm run dev
```

The terminal then shows a local address, which is usually `http://localhost:5173`. Open this address in your browser.

## How it is built

The website is written in TypeScript and uses [React](https://react.dev) for the user interface. The 3D scene is drawn with [three.js](https://threejs.org) and [React Three Fiber](https://github.com/pmndrs/react-three-fiber). The surfaces of the samples are created by a custom shader. [Zustand](https://github.com/pmndrs/zustand) stores the current state of the app and [Vite](https://vite.dev) builds the website.

The code is divided into these folders.

| Folder | Content |
| --- | --- |
| `src/data` | The texts and the scientific data |
| `src/science` | The calculations for orbitals, crystals, decay and light |
| `src/scene` | Everything that is drawn in 3D |
| `src/ui` | The sheets of paper, the notes and the menus |
| `public` | The fonts, the paper photos and the surface textures |
| `tools` | The scripts that prepare the data and the images |


## How accurate it is

Some parts of this project are based on measurements while others are calculated or simplified.

- Measured data is used for densities, melting points, crystal structures and spectral lines. The colours of 34 elements are calculated from measured optical data. The other colours are estimates.
- Calculated models are used for the electron clouds and the glow of hot samples. The electron clouds are based on the hydrogen solutions of the Schrödinger equation and on Slater's rules.
- Artistic models are used for the shapes and surfaces of the samples. They show what such samples typically look like but they are not scans of real objects.

Some elements are so radioactive or so rare that a realistic sample is not possible. The website tells you when a sample is only an artistic impression. From fermium onwards no sample is shown because nobody has ever produced a visible amount of these elements.

## Sources and credits

The element data is adapted from [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) and is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The fonts, photos and other materials are listed in [CREDITS.md](CREDITS.md). All scientific sources are listed in `src/data/sources.ts` and on the About page of the website.

## About me

My name is Elif Akpinar and I enjoy combining science, mathematics, coding and art. If you have a question or an idea for a project, you can write to me at [elifakpinar2005@gmail.com](mailto:elifakpinar2005@gmail.com).