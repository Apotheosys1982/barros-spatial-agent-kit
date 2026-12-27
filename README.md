<p align="center">
  <a href="https://apotheosys1982.github.io/barros-spatial-agent-kit/">
    <picture>
      <source media="(max-width: 600px)" srcset="docs/landing/banner-mobile.jpg">
      <img src="docs/landing/banner.jpg" width="100%" alt="BARROS Spatial · Build your own 3D worlds with an AI agent. Open the landing page.">
    </picture>
  </a>
</p>

<p align="center">
  <a href="AGENTS.md"><img src="docs/badges/agent.svg" alt="Start with the agent guide"></a> &nbsp;
  <a href="docs/first-asset.md"><img src="docs/badges/asset.svg" alt="Create your first asset"></a> &nbsp;
  <a href="docs/workflows.md"><img src="docs/badges/workflows.svg" alt="Explore all thirteen workflows"></a>
</p>

[Open BARROS Spatial](https://apotheosys1982.github.io/barros-spatial-agent-kit/) to copy the agent prompt or download the kit.

## Give this repository to your agent

Build an original prop, character or environment from a brief. Keep the editable master, make a smaller runtime version and check that another person can reproduce it. This kit contains instructions and tools. You supply the creative direction and generate the assets on your machine.

Copy this into an agent that can read files and run commands.

> Read AGENTS.md in https://github.com/Apotheosys1982/barros-spatial-agent-kit. My project is **[describe the scene, character or object]** for **[target device and use]**. Inventory my tools first. Create one original asset, preserve an editable master, export a GLB and give me the verification record. Work locally by default. Ask before spending credits, uploading my files or publishing anything. Show me what you actually tested and what still needs my review.

## First build

With Python 3.10+ and Blender 4.5 LTS installed, run these commands in a terminal. The example builds an adjustable trail sign with an animated pointer. Choose a fresh output directory for every version.

```sh
git clone https://github.com/Apotheosys1982/barros-spatial-agent-kit.git
cd barros-spatial-agent-kit
python3 tools/spatial.py doctor
python3 tools/spatial.py demo ../my-marker --height 1.8 --color 168C81
python3 tools/spatial.py verify ../my-marker
```

[Setup and troubleshooting](docs/first-asset.md) covers a missing Blender executable, the output files and the limits of the checks.

| Your goal | Start here | Inspect first |
| --- | --- | --- |
| Make a new athlete or prop | [Reference art and reconstruction](docs/art.md) | Proportions, views, materials and usable rights |
| Animate a character | [Rigging and pose correction](docs/motion.md) | Contact, clothing and transitions |
| Build an interactive world | [World design and rendering](docs/worlds.md) | Scale, collision and lighting |
| Ship a reproducible result | [Testing and handoff](docs/verification.md) | Performance, provenance and a clean rebuild |

### See the methods in use

[ALPINE](https://github.com/Apotheosys1982/alpine) · [Frontier Ground](https://github.com/Apotheosys1982/frontier-ground) · [Aether Observatory](https://github.com/Apotheosys1982/aether-observatory) · [Solace](https://github.com/Apotheosys1982/solace-arroyo) · [WHITEOUT](https://github.com/Apotheosys1982/whiteout-beyond-the-ridge)

The showcases are optional examples. No game downloads, BARROS production files, cloud accounts or model weights are required for the first build.

---

<sub>John Barros · BARROS Spatial &nbsp; / &nbsp; <a href="docs/badges/sources.txt">ShieldCN artwork</a> · <a href="docs/tools.md">Tool directory</a> · <a href="docs/verification.md">Verification checklist</a></sub>

## Engine ownership

[Spatial inheritance and release limits](ARCH-001.md) · [Qualification receipt](ARCH-001.json)
