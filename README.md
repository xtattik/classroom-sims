# Classroom Sims

Smaller classroom games and simulations, one folder each, deployed together as one Cloudflare Pages site. They are listed on the Classroom Games hub.

| Folder | What it is | Copied from (JavaScript_Projects) |
| --- | --- | --- |
| `battleship/` | Battleship on a Cartesian Plane (Maths, Stage 4) | `BattleShip/battleship_V14.html` |
| `generator-lab/` | Generator Lab 3D (Physics, Stage 5/6) | `Generator-Sim/generator-3d.html` |
| `disease-spread/` | Disease Spread Simulator (Biology, Stage 5) | `DiseaseSIM/DiseaseSIM1.HTML` |
| `plant-life/` | Plant Life Simulator (Biology, Stage 4) | `Plant SImulator/PlantSIM3.html` |

Each game is the `index.html` in its folder, so its address is `https://<site>/<folder>/`.

`disease-spread/` has its own copy of Chart.js (`chart.umd.min.js`, v4.6.3, MIT licence), so it works offline and doesn't depend on a CDN.

JavaScript_Projects stays as the working scratchpad. Copy a finished version here when it's ready for students.

## Deploy

Cloudflare → Workers & Pages → Create → Pages → Connect to Git → this repo. Project name `classroom-sims`, framework None, build command blank, output directory `/`.
