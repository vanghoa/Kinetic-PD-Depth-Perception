# Depth Glass — iPhone Cardboard Camera Test

Open `index.html` from a secure web server (HTTPS is required on iPhone for camera permission). Press **Start camera test**, permit access, set zoom and eye spacing, then rotate the phone landscape and put it into the Cardboard viewer.

## Local HTTPS with VS Code Go Live

This folder is configured for the Live Server extension on port `5500` using a certificate for the current Wi-Fi address, `192.168.1.40`.

1. Stop Go Live if it is already running, then start it again from this folder.
2. On the iPhone, join the same Wi-Fi and open `https://192.168.1.40:5500` in Safari.
3. Install the project local CA on the iPhone (see the handoff instructions) and enable full trust, then reload the address.

If the computer gets a new Wi-Fi address, regenerate the certificate for its new address and update this section.

## Routes

- `/` — Cardboard camera viewer
- `/art/` — prepared art-experience canvas

## Notes

- The page requests the environment/rear camera.
- Zoom always works as visual (digital crop) zoom. Where Safari exposes the camera `zoom` constraint, the page will use it too.
- This is a stereo camera/testing view, not tracked world AR. For plane tracking or 3D objects anchored to a room, use a native ARKit app or a WebXR-capable iOS shell.
- Use HTTPS when hosting. `localhost` is also accepted while developing on a computer, but not when opening from an iPhone over the network.
