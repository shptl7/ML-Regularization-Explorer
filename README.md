# ML Regularization Explorer

> Interactive visualization of how regularization prevents overfitting — train real neural networks in your browser and watch L1, L2, dropout, and 4 other techniques reshape decision boundaries, weight distributions, and loss surfaces in real time.

![ML Regularization Explorer — Comparison Lab](docs/media/comparison.png)

**🔗 Live demo: [shptl7.github.io/ML-Regularization-Explorer](https://shptl7.github.io/ML-Regularization-Explorer/)**

[![CI](https://github.com/shptl7/ML-Regularization-Explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/shptl7/ML-Regularization-Explorer/actions/workflows/ci.yml)

Runs entirely in your browser — no backend, no TensorFlow, no data leaves the page. Or run it locally (see [Getting started](#getting-started)); the whole app builds to a single self-contained HTML file.

---

## Demo

**Watching a network overfit, and rotating the loss surface it's descending:**

| Decision boundary forming (spiral) | 3D loss landscape |
|:---:|:---:|
| ![Boundary forming](docs/media/boundary.gif) | ![Loss landscape](docs/media/landscape.gif) |

---

## What it does

Regularization is usually taught as equations. This tool lets you *see* it: pick a dataset, choose the techniques you want to compare, and watch real neural networks train side-by-side — then dig into the decision boundaries, weight sparsity, gradient flow, and loss geometry each one produces.

- **7 techniques**, hand-implemented from their gradient update rules — from no regularization to elastic net.
- **5 synthetic datasets** (plus draw-your-own), each chosen to force a different boundary shape.
- **Live everything** — change λ, dropout rate, learning rate, or the network architecture and everything retrains instantly.

## Features

- **Comparison Lab** — train up to 4 techniques at once on the same data, with decision-boundary heatmaps, weight-distribution histograms, train/validation loss curves, and a model-complexity meter.
- **Per-technique gradient-flow charts** — see gradient norms over training and catch vanishing/exploding gradients.
- **Visual architecture editor** — add hidden layers and neurons by hand; the parameter count updates live.
- **Draw-your-own datasets** — sketch two classes on a canvas and every technique trains on your points.
- **Decision Boundary Playground** — scrub through training epoch-by-epoch and watch overfitting happen.
- **3D loss landscape** — rotate the surface and switch techniques to see L1's diamond vs. L2's bowl.
- **Data augmentation** — noise, rotation, scaling, cutout, and mixup as implicit regularization.
- **LR schedules** — constant, step, exponential, cosine, warmup+cosine, and cyclic.
- **Deep dives, guided tutorial, quiz, and a gamified challenge mode** for identifying techniques from their fingerprints.
- **Preset gallery** with configurations that load with one click, plus **JSON export** and **shareable URLs**.
- **Searchable glossary** and a formula cheat sheet in the Resources tab.
- **Dataset Atlas** — train one technique across all five datasets at once to see where it generalizes and where it overfits.
- **Multi-class datasets** — 3-Blobs and 3-Spiral train a softmax network (cross-entropy); boundaries render three regions with shape-coded classes.
- **Dataset pickers** (circles, moons, spiral, blobs, XOR) with noise + sample-count controls on every data-driven view.
- **Deep-linkable pages** via URL hash (browser back/forward works) and **one-click PNG export** of any decision-boundary map.
- **Keyboard shortcuts** for every page (`C` = Comparison, `B` = Boundary, `L` = Landscape, `?` = help, …).

## Screenshots

**Dataset Atlas** — one regularizer across every dataset at once; the per-panel overfit gap shows exactly where it breaks down:

![Dataset Atlas](docs/media/atlas.png)

**Multi-class** — 3-class datasets train a softmax network; the map renders three regions with shape-coded points (circle / square / triangle):

![Multi-class decision boundary](docs/media/multiclass.png)

**Draw your own dataset** — sketch two classes and train every technique on them instantly:

![Custom dataset](docs/media/comparison-custom.png)

**Visual architecture editor** — build the network by hand with a live parameter count:

![Architecture editor](docs/media/comparison-architecture.png)

<details>
<summary><b>Preset gallery</b> — one-click, shareable configurations (click to expand)</summary>

![Preset gallery](docs/media/comparison-presets.png)

</details>

<details>
<summary><b>Technique Deep Dive</b> — intuition, toggleable math, and live "no-reg vs. with-reg" demos (click to expand)</summary>

![Deep Dive](docs/media/deepdive.png)

</details>

<details>
<summary><b>Data augmentation</b> — augmentation as implicit regularization (click to expand)</summary>

![Data augmentation](docs/media/augmentation.png)

</details>

<details>
<summary><b>LR schedules & challenge mode</b> (click to expand)</summary>

![LR schedules](docs/media/optimizer.png)
![Challenge mode](docs/media/challenge.png)

</details>

<details>
<summary><b>Resources, glossary & quiz</b> (click to expand)</summary>

![Resources](docs/media/resources.png)
![Quiz](docs/media/quiz.png)

</details>

<details>
<summary><b>Home & guided tutorial</b> (click to expand)</summary>

![Home](docs/media/home.png)
![Tutorial](docs/media/tutorial.png)

</details>

<details>
<summary><b>Full workspace views</b> — Boundary Playground & 3D Loss Landscape (click to expand)</summary>

![Decision Boundary Playground](docs/media/boundary.png)
![3D Loss Landscape](docs/media/landscape.png)

</details>

## Regularization techniques

| Technique | Category | Effect | PyTorch analog |
|---|---|---|---|
| No Regularization | Baseline | Overfits freely — the control to compare against | — |
| L1 (Lasso) | Penalty | Drives weights to exactly zero → sparse models | `λ · w.abs().sum()` |
| L2 (Ridge) | Penalty | Shrinks all weights toward zero → smooth boundaries | `torch.optim.SGD(weight_decay=…)` |
| Elastic Net | Penalty | Blends L1 + L2 via a mixing ratio | `λ(α·L1 + (1−α)·L2)` |
| Dropout | Stochastic | Randomly disables neurons → prevents co-adaptation | `torch.nn.Dropout(p)` |
| Weight Decay | Update rule | Multiplies weights by `(1 − ηλ)` each step (decoupled) | `torch.optim.AdamW` |
| Early Stopping | Training control | Halts when validation loss stops improving | manual val-loss monitoring |

Each technique is applied at the gradient step in [`src/engine/network.ts`](src/engine/network.ts) — a hand-written feed-forward net (He init, ReLU, sigmoid output, binary cross-entropy, online SGD with backprop) with no ML dependencies, so every update rule is inspectable.

## Datasets

| Dataset | Forces the model to learn… |
|---|---|
| Circles | A closed, curved boundary between concentric rings |
| Moons | Two interleaving crescents — the canonical non-linear split |
| Spiral | Intertwined spirals — a high-frequency boundary that's easy to overfit |
| Blobs | Four Gaussian clusters in an XOR arrangement |
| XOR | The classic non-linearly-separable checkerboard |
| Custom | Whatever you draw on the canvas |

## Tech stack

- **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Recharts** for loss/accuracy/gradient charts; **Canvas API** for boundaries, histograms, and the 3D surface
- **KaTeX** for math rendering
- **Vite 7** (bundled to a single self-contained HTML file via `vite-plugin-singlefile`)
- Custom neural network — no TensorFlow, no ML libraries

## Getting started

```bash
# install
npm install

# run the dev server
npm run dev

# type-check + production build (outputs a single dist/index.html)
npm run build

# run the engine unit tests (Vitest)
npm test

# preview the production build
npm run preview
```

Requires Node 18+.

## Project structure

```
src/
  engine/
    network.ts          # neural net + regularization update rules (core logic)
    advancedNetwork.ts  # BatchNorm, LayerNorm, extra activations
    optimizers.ts       # SGD, Adam, AdamW, LR schedulers
    datasets.ts         # synthetic 2D generators
    augmentation.ts     # noise, rotation, scaling, cutout, mixup
  pages/                # one file per page (Comparison, Boundary, Landscape, …)
  components/           # canvas visualizers, sliders, editors, modals
  hooks/                # keyboard shortcuts, progress tracking, URL state
  App.tsx               # layout, routing, keyboard shortcuts
```

## License

[MIT](LICENSE) © Shrey Patel
