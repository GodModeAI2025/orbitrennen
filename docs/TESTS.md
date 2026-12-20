# Orbitrennen prüfen

Zum Spielen reicht die HTML-Datei. Die Tests unten nutzen Node.js 22 oder neuer und für Browserläufe Playwright. Führe sie im Projektordner aus.

## Regeln ohne Browser

```sh
node --test tests/rules.cjs
```

Der Test liest die tatsächlich ausgelieferten Regeln aus der HTML-Datei.

## Offline und Mehrspieler mit lokaler Vermittlung

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
node tests/verify.cjs chromium
node tests/verify.cjs webkit
node tests/multiplayer.cjs
```

Die Installation benötigt ein Netz. Die Bedienproben laufen danach über lokale Dateien. `verify.cjs` verwendet je Browser 1360, 390 und 320 CSS-Pixel Breite. Das kleinste Profil schaltet WebGL 2 ab. Geprüft werden unter anderem Regeln, Eingabeprüfung, Browser-Test, Spielzüge, Computergegner und Neustart. Im Offline-Lauf müssen externe Anfragen ausbleiben.

`multiplayer.cjs` öffnet vier getrennte Browserkontexte. Der Standardlauf ersetzt die externe Vermittlung durch einen lokalen Nachrichtenaustausch im Testprozess und lässt die externen ICE-Server weg. Die eigentlichen Spielaktionen nehmen den echten WebRTC-Datenkanal. Alle vier Crews würfeln und ziehen. Ein Gast verlässt die Runde und kehrt mit unverändertem Verlauf zurück.

Der Test liest die sichtbaren Zugangebote eines Gastes noch im selben Klick aus. Während die Bestätigung aussteht, dürfen keine alten Ziele aktiv sein. Die Zuganzeige nennt die gesendete Aktion und die Spielfläche meldet `aria-busy`. Nach der Bestätigung geht die Partie weiter.

## Optional mit externem Verbindungsdienst

Nur mit einer Verbindung zum Internet und neutralen Testnamen ausführen. Die folgenden Tests verwenden erst einen gemeinsamen WebRTC-Raum, dann einen separaten Relay-Raum mit WebKit.

```sh
node tests/multiplayer.cjs --direct
node tests/multiplayer.cjs --relay --webkit
```

Mit der zusätzlichen Option `--pages` wird bei jedem Aufruf die öffentliche Spielseite geladen und mit dem lokalen HTML verglichen. Dazu muss dieselbe Version bereits veröffentlicht sein. Der Test erzeugt flüchtige Räume. Er prüft mehrere Browserkontexte auf demselben Rechner. Andere Netze und echte Mobilgeräte erfordern eigene Proben.

## Zu zweit an verschiedenen Orten

Öffnet den veröffentlichten Link auf verschiedenen Geräten. Verwendet möglichst WLAN und Mobilfunk. Teilt die Einladung privat. Vergleicht nach jeder Aktion den Spielverlauf. Lasst einen Gast kurz aussteigen und im selben Tab wieder beitreten. Prüft Pause, Platzzuordnung und das Ende durch den Host. Falls „Direkt“ nicht zustande kommt, wiederholt die Probe mit einem neuen Relay-Raum.

## Wiederherstellung prüfen

Die Browserläufe verwenden Wegwerfprofile. Der lokale Test umfasst gemeinsames Spiel und Spiel gegen den Computer, Fortsetzen, Löschabbruch, Bestätigung, unlesbare Version und gesperrten Speicher. Chromium beendet den Renderer über `Page.crash`. WebKit schließt den Tab kontrolliert.

```sh
node tests/local-recovery.cjs chromium
node tests/local-recovery.cjs webkit
node tests/multiplayer.cjs --recover
node tests/multiplayer.cjs --recover --pending
node tests/multiplayer.cjs --recover --write-failure
node tests/multiplayer.cjs --concurrent-rematch
```

Der Mehrspielertest prüft nach einer bestätigten Aktion den Absturz des Host-Tabs, Wiederherstellung im gleichen Browserprofil, die Sperre gegen einen zweiten Host und die Fortsetzung mit den ursprünglichen Gästen. Bei einer blockierten Datenbank bleibt der letzte bestätigte Stand maßgeblich. Eine gesonderte Probe bricht die nächste Transaktion absichtlich ab. Der Revanchetest überlappt die Zusagen bei verzögerter Speicherung. Standardmäßig ersetzt der Test die Vermittlung durch einen lokalen Signalaustausch. Für eine Prüfung mit öffentlichen Diensten ausschließlich fiktive Namen und frische Räume verwenden. `--direct` beziehungsweise `--relay` aktiviert die externen Dienste. `--pages` lädt die veröffentlichte Seite und vergleicht ihre Bytes mit der lokalen Datei.

## Quellen und Lizenztexte prüfen

Die beiden folgenden Läufe öffnen die Offline-Ansicht mit Touch beziehungsweise Tastatur, vergleichen die aufgeklappten Texte mit den Projektdateien und prüfen Escape, Fokusrückkehr und Linkziel. Das externe Ziel wird lokal abgefangen. Mit `--pages` als letztem Argument prüft der Test die öffentliche Seite und vergleicht die HTML-Datei byteweise.

```sh
node tests/licenses.cjs chromium
node tests/licenses.cjs webkit
```

## Startbild und Klänge

Diese Programme akzeptieren zusätzlich `--pages` für die veröffentlichte Fassung. Sie vergleichen die HTML-Datei vor dem Test mit dem lokalen Stand.

```sh
node tests/welcome.cjs chromium
node tests/welcome.cjs webkit
node tests/sound.cjs chromium
node tests/sound.cjs webkit
node tests/throw.cjs chromium
node tests/throw.cjs webkit
```

Der Startbildtest misst veränderte Bildpunkte, Tab- und Touchbedienung sowie das Anhalten in Dialogen, im Spiel und bei Bewegungsreduktion. Der Klangtest prüft alle erzeugten Stereopuffer, misst das Signal bei echten Spielaktionen vor der Audioausgabe und prüft das Stummschalten. Physische Lautsprecher sind damit nicht geprüft.

`node tests/multiplayer.cjs --mixed` spielt mit Chromium als Host und WebKit als Gast. Die umgekehrte Rollenverteilung erfordert zusätzlich `--webkit`. Der Test vergleicht die tatsächlich verwendeten Browser. Ohne `--direct` oder `--relay` bleibt die Vermittlung lokal.

Der Würfeltest setzt im isolierten Browser feste Ergebnisse für Bonuswürfe und einen blockierten Zug. Während der Drehung kontrolliert er Ansage, Spielstand, Grafik und Tastaturfokus. Er unterbricht einen gespeicherten Wurf vor der Anzeige und prüft nach Rückkehr die Augenzahl. Chromium verwendet `Page.crash`, WebKit das Schließen des Tabs. Die Vierpersonenprobe verwendet echte Zufallswürfe und vergleicht die Zwischenbilder und Ergebnisse aller Plätze.
