# Orbitrennen · Quellen und Lizenzen

Die Schaltfläche **Quellen & Lizenzen** öffnet die Hinweise direkt in der HTML-Datei. Der Aufruf lädt keine Ressourcen nach. Links zu den Originalquellen führen aus der Anwendung heraus.

## Eigenes Projekt

Für den eigenen Spielcode und die eigens erstellte Gestaltung wird hier keine neue Lizenz erteilt. Die folgenden Bedingungen beziehen sich jeweils auf die bezeichnete Komponente. Das Spielbild steckt in der HTML-Datei. Das Vorschaubild zum Teilen liegt separat im Repository.

Startanimation und Spielklänge sind eigene Arbeiten. Die Grafik entsteht mit Canvas 2D, die Klänge mit Web Audio. Dafür sind keine fremden Tonaufnahmen, Musikstücke oder Animationsbibliotheken eingebunden.

## Enthaltene Quellen

| Quelle | Lizenz | Verwendung |
| --- | --- | --- |
| [@fontsource-variable/exo-2 5.3.1](https://fontsource.org/fonts/exo-2) | OFL-1.1 | Lokal eingebettete Schrift im Format WOFF2, lateinischer Zeichensatz. |
| [@fontsource-variable/space-grotesk 5.3.1](https://fontsource.org/fonts/space-grotesk) | OFL-1.1 | Lokal eingebettete Schrift im Format WOFF2, lateinischer Zeichensatz. |
| [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) | MIT | Kazuhiko Arase. Erstellt den QR-Code für die Einladung im Browser. |
| [@daviroo/iroh-web 0.1.2](https://github.com/daviroo/iroh-web/tree/718afeaff2f108cd4cd65779bbb99257afb572ad) | MIT oder Apache-2.0 | David Borthwick. Für Relay-Räume ist die Browser-Anbindung mit WebAssembly eingebettet. Hier gilt die MIT-Option. |

Die [Komponententexte](../THIRD_PARTY.txt) sind in der Seite unter dem Bezeichner `third-party` enthalten. Die [Relay-Hinweise](RELAY-NOTICES.txt) listen zusätzlich 254 mögliche Rust-Pakete des zugehörigen Quellstands vor Optimierung auf. In der Seite ist dieser Anhang gzip-komprimiert. Die Liste ist keine Messung des finalen Maschinencodes.

## Zeichen und externe Dienste

Das GitHub-Zeichen verlinkt auf das jeweilige Repository. GitHub und das GitHub-Logo sind Marken von GitHub, Inc. [GitHub Brand Toolkit](https://brand.github.com/foundations/logo).

- [PeerJS Cloud](https://peerjs.com/) · Vermittlung beim Verbindungsaufbau. Der Browser spricht das Protokoll direkt. Das PeerJS-Clientpaket ist hier nicht eingebettet. Google STUN und optional ein eigener TURN-Dienst helfen beim Verbinden.
- [n0 Relay](https://docs.iroh.computer/concepts/security-privacy) · Nur bei Wahl der Relay-Verbindung. Für den Betrieb gelten die eigenen Bedingungen des Anbieters.

## Orientierung, Formate und Schnittstellen

Die folgenden Projekte dienen als Referenzen für Aufbau, Gestaltung und Prüfung. Die genannten Lizenzen betreffen die jeweiligen Vorlagen. Sie werden hier getrennt von mitgelieferten Komponenten aufgeführt.

- [Echo](https://github.com/GodModeAI2025/Echo/blob/main/LICENSE) · MIT
- [CollaborationDraw](https://github.com/GodModeAI2025/CollaborationDraw/blob/main/LICENSE) · Apache-2.0
- [Apple Design Skill · Dick Wu](https://github.com/dickwu/apple-design-skill/blob/main/LICENSE) · MIT
- [Apple Design · Emil Kowalski](https://github.com/emilkowalski/skills/blob/main/LICENSE) · MIT

Technische und fachliche Referenzen. Die Links führen zu den jeweiligen Herausgebern. Die Dokumente und ihre Originaltexte sind keine mitgelieferten Bibliotheken.

- [WebRTC](https://www.w3.org/TR/webrtc/)
- [WebGL 2](https://registry.khronos.org/webgl/specs/latest/2.0/)
- [WebMCP · Entwurf](https://webmachinelearning.github.io/webmcp/)

- [Web Audio API](https://www.w3.org/TR/webaudio/)
- [Canvas 2D](https://html.spec.whatwg.org/multipage/canvas.html)

## Entwicklung und Nachprüfung

Die folgenden Werkzeuge werden separat installiert. Ihre Lizenzen beziehen sich auf die Werkzeuge. Für die Benutzung der HTML-Datei ist keine Installation nötig.

- [axe-core](https://github.com/dequelabs/axe-core) · MPL-2.0
- [Playwright](https://github.com/microsoft/playwright) · Apache-2.0
- [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) · MIT und separate Komponententexte

Zum Prüfen der lokalen Ansicht siehe [Browser- und Funktionstests](TESTS.md).
