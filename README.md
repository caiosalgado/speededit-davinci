# SpeedEdit for DaVinci — Essential Stream Deck + Plugin

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Platform: macOS](https://img.shields.io/badge/Platform-macOS-blue.svg)](https://www.apple.com/macos/)
[![Stream Deck SDK](https://img.shields.io/badge/Stream%20Deck-SDK%202.0-purple.svg)](https://docs.elgato.com/streamdeck/sdk/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)

> Stream Deck + plugin for editing in DaVinci Resolve, with 4 dials and 16 buttons.

**⚠️ Currently macOS-only** — Windows support planned for future releases.

![SpeedEdit Demo](./assets/speededit-hero.png)

## ✨ Features

### 🎛️ **4 Smart Dials (Encoders)**
- **Zoom Control** — Twist to zoom in/out, press to fit timeline
- **Playhead Control** — Spin for frame-perfect scrubbing, press to switch between one frame and one second  
- **Jump Control** — Turn to hop between cuts, press for edit point selection
- **Edit Point Dial** — Twist to nudge the selected edit point, press to change the side of the cut

### 🔘 **16 Buttons**
- **Playback Controls** — J/L/K workflow, Play/Pause, Play Reverse/Forward
- **Editing Tools** — Cut, Trim Mode Toggle, Delete, Ripple Delete
- **Smart Selection** — Select clips left/right of playhead across all tracks
- **Organization** — Move clips up/down between tracks, Magnetic toggle
- **Advanced** — Ripple Trim Start/End, Disable Clip, Fullscreen Toggle

---

## 🚀 Quick Start

### Prerequisites
- **macOS 12+** (Monterey or later)
- **Stream Deck +** device
- **DaVinci Resolve** (any version)
- **Node.js 20+** (for development)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/caiosalgado/speededit-davinci.git
   cd speededit-davinci
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build and install:**
   ```bash
   npm run pack
   open com.caio.davinci.streamDeckPlugin
   ```

4. **Grant accessibility permissions:**
   - System Settings → Privacy & Security → Accessibility
   - Add Stream Deck app and enable it ✅

---

## 🛠️ Development

### Development Mode
```bash
npx streamdeck link com.caio.davinci.sdPlugin
npm run watch
```
This starts the plugin in development mode with hot reloading.

### Building for Distribution
```bash
npm run pack
```

### Tests
```bash
npm test
npm run validate
```
The tests run the built plugin against a fake Stream Deck and check the keys each button and dial sends. They do not need Resolve or the hardware.

### Project Structure
```
├── src/
│   ├── actions/          # Individual button/dial implementations
│   ├── utils/            # Shared utilities (keyboard, AppleScript)
│   └── plugin.ts         # Main plugin entry point
├── com.caio.davinci.sdPlugin/
│   ├── manifest.json     # Plugin metadata and configuration
│   ├── imgs/             # Icons and images
│   └── bin/              # Compiled JavaScript
└── package.json          # Dependencies and scripts
```

---

## 🎯 Complete Button Reference

### **Playback Controls**
| Button | Shortcut | Function |
|--------|----------|----------|
| Play Pause | `Space` | Start/stop playback |
| Play Forward | `L` | Play forward (multiple presses = faster) |
| Play Reverse | `J` | Play reverse (multiple presses = faster) |

### **Editing Tools**
| Button | Shortcut | Function |
|--------|----------|----------|
| Cut Clip | `Cmd + B` | Razor split at playhead |
| Delete Clip | `Backspace` | Remove clip (leaves gap) |
| Ripple Delete | `Shift + Backspace` | Remove clip (closes gap) |
| Trim Mode Toggle | `T` / `A` | Switch between Trim and Selection modes |
| Disable Clip | `D` | Enable/disable selected clip |

### **Smart Selection**
| Button | Shortcut | Function |
|--------|----------|----------|
| Select Left | `Option + Cmd + Y` | Select the clip under the playhead and all before it |
| Select Right | `Option + Y` | Select the clip under the playhead and all after it |
| Magnetic Toggle | `N` | Toggle timeline snapping |

### **Organization**
| Button | Shortcut | Function |
|--------|----------|----------|
| Move Clip Up | `Option + ↑` | Move clip to track above |
| Move Clip Down | `Option + ↓` | Move clip to track below |

### **Advanced Editing**
| Button | Shortcut | Function |
|--------|----------|----------|
| Ripple Trim Start | `Cmd + Shift + [` | Trim start to playhead |
| Ripple Trim End | `Cmd + Shift + ]` | Trim end to playhead |
| Fullscreen Toggle | `Cmd + F` | Toggle the cinema viewer |

### **Smart Dials (Encoders)**
| Dial | Rotate | Press | Function |
|------|--------|-------|----------|
| Zoom Control | `Cmd + +/-` | `Shift + Z` | Zoom timeline / Fit all |
| Playhead Control | `←/→`, with `Shift` in fast mode | Toggle mode | Move one frame / one second |
| Jump Control | `↑/↓` | `V` | Jump to cuts / Edit point select |
| Edit Points | `Shift + ,/.` | `U` | Nudge the selected edit / Change side |

---

## 🔧 Technical Implementation

### **AppleScript Integration**
The plugin sends the default DaVinci Resolve shortcuts with AppleScript (`src/utils/keyboard.ts`):

- It brings Resolve to the front first. If Resolve is closed or does not come to the front, no key is sent, so a Delete never reaches another app.
- Keys go out one at a time, in order. Fast dial turns are merged into one call, so no step is lost.

### **Key Code Usage**
For special keys, we use macOS key codes instead of character strings:
- **Arrow Keys**: Up (126), Down (125), Left (123), Right (124)
- **Special Chars**: Space (49), Delete (51), Brackets (33, 30)

### **Error Handling**
When a key cannot be sent, the button or dial shows the Stream Deck alert and the reason goes to the plugin log.

### **Known Limits**
- It sends keyboard shortcuts, so it needs the default ones in Resolve. A custom preset works if it keeps the shortcuts listed above.
- Resolve does not report snapping, so the Magnetic icon can be out of step if you also toggle snapping in Resolve.

---

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/new-button
   ```
3. **Follow the coding standards**
   - Use TypeScript
   - Extend `ShortcutButton` or `ShortcutDial`
   - Add the keys to `test/plugin.test.mjs`
4. **Submit a pull request**

### **Adding New Buttons**
1. Create action file in `src/actions/`
2. Register in `src/plugin.ts`
3. Add to `manifest.json`
4. Add icon in `imgs/actions/buttons/`

---

## 📋 Requirements

### **System Requirements**
- macOS 12.0+ (Monterey)
- Stream Deck + hardware
- DaVinci Resolve (any version)

### **Development Requirements**
- Node.js 20+
- Stream Deck CLI
- TypeScript knowledge

---

## 🐛 Troubleshooting

### **Commands don't work**
1. Verify accessibility permissions for Stream Deck
2. Ensure DaVinci Resolve is the active application
3. Check that shortcuts are set to default in DaVinci

### **Plugin doesn't load**
1. Run `streamdeck validate com.caio.davinci.sdPlugin`
2. Check for compilation errors: `npm run build`
3. Restart Stream Deck application

### **Development Issues**
1. Ensure Node.js 20+ is installed
2. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check logs in Stream Deck console

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Elgato** for the Stream Deck SDK
- **Blackmagic Design** for DaVinci Resolve
- **TypeScript** community for excellent tooling

---

## ⚠️ Disclaimer

*DaVinci Resolve® and Stream Deck® are registered trademarks of their respective owners. This plugin is an independent project and is not affiliated with Blackmagic Design or Elgato.*

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/caiosalgado/speededit-davinci/issues)
- **Discussions**: [GitHub Discussions](https://github.com/caiosalgado/speededit-davinci/discussions)
- **Documentation**: [Stream Deck SDK Docs](https://docs.elgato.com/streamdeck/sdk/)

---

**Made with ❤️ for the DaVinci Resolve editing community** 