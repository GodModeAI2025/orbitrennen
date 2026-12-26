# Orbitrennen im Browser

Die spielbare Datei ist `index.html`. Sie lädt keine Bibliotheken, Schriften oder Grafikdateien nach. Das Brett kombiniert eine WebGL-2-Fläche mit fokussierbaren HTML-Schaltflächen und eigenen Vektorgrafiken. Wenn kein WebGL-Kontext aufgebaut werden kann oder er verloren geht, bleibt das Spielfeld in CSS sichtbar. Der Computergegner nutzt einen Web Worker. Der Browser kann bei blockierten Workern im Hauptfenster rechnen.

## Rollen und Abgleich

Ein Host hält den verbindlichen Spielstand in seinem Tab. Gäste schicken einzelne Aktionen mit Runde und Versionsnummer. Der Host prüft Sitzplatz und Zugrecht und sendet den bestätigten Stand zurück. Eine lokale Kennung im Sitzungsspeicher erlaubt dem gleichen Tab die Rückkehr, sofern der Browser Sitzungsspeicher zulässt. Ein neuer Tab oder ein anderes Geräteprofil hat diese Kennung üblicherweise nicht. In einem laufenden Spiel kann niemand einen zusätzlichen Platz einnehmen.

Nur der Host ermittelt die Augenzahl über crypto.getRandomValues mit gleichmäßiger Auswahl von 1 bis 6. Die Gäste fordern Würfe an und wählen eine eigene Rakete. Es lassen sich weder der Zahlenwert noch eine fremde Figur über die normale Steuerung vorgeben. Der Host prüft Sternschutz, Landefeld und Ziel. Der Verlauf zeigt bis zu 128 Einträge.

Die Teilnehmer vertrauen dem Browser des Hosts. Für eine private Runde sollte der Code vertraulich bleiben. Einladungen gehören nicht in öffentliche Beiträge oder Fehlerberichte.

## Was das Gerät verlässt

- Beim Aufruf von GitHub Pages erhält GitHub die übliche Seitenanfrage. Einladungen tragen den Code im URL-Fragment `#raum=`. Er gehört nicht zur HTTP-Anfrage der Seite. Das Teilen der vollständigen Adresse gibt den Code weiter.
- Erst nach **Raum öffnen** oder **Beitreten** startet die Online-Verbindung. Ein Direkt-Raum nutzt die [PeerJS-Vermittlung](https://peerjs.com/server/getting-started), Google STUN und gegebenenfalls den selbst gewählten TURN-Dienst. Bei WebRTC können Gegenstellen und beteiligte Dienste IP-Adressen sehen. Optionale TURN-Zugangsdaten werden für die Verbindung im Tab verwendet und nicht in die Einladung geschrieben.
- Im Relay-Modus wird das mitgelieferte iroh-Modul geladen. Der öffentliche [n0-Relay-Dienst](https://docs.iroh.computer/concepts/security-privacy) vermittelt verschlüsselte Daten und kann Verbindungsmetadaten wie IP-Adresse, Zeitpunkt und Datenmenge sehen. Die öffentlichen Dienste können ausfallen. Sie sind für private Freizeitrunden mit unvertraulichen Spielnamen vorgesehen.
- Die Mitspielenden sehen Namen, Zugrecht, Spielzüge und Ergebnisse. Das Spiel benötigt weder Mikrofon noch Kamera. Das Einlesen eines QR-Codes geschieht auf dem Gerät des Gasts.
- Der lokale Browser-Test eröffnet zwei WebRTC-Endpunkte ohne externe ICE-Server, lädt das integrierte Relay-Modul und prüft das Zeichnen des Bretts. Ein ausbleibender lokaler Test schließt Verbindungen mit einer anderen Browser-Engine nicht aus.

## WebMCP

Mit [WebMCP](https://webmachinelearning.github.io/webmcp/) können kompatible Browser einer Assistenz gezielt benannte Werkzeuge anbieten. Orbitrennen registriert ausschließlich `get_game_status` ohne Parameter. Das Werkzeug gibt Spielname, Phase, Platzanzahl, belegte Plätze und die Seite am Zug aus. Es liefert keine Spielnamen von Personen, keine Einladung und keine Brettdaten. Es darf keine Spielzüge auslösen.

Öffne **WebMCP** auf der Startseite. Wenn das Werkzeug dort angemeldet ist, frage deinen passenden Browser-Assistenten beispielsweise „Frage get_game_status ab. Wie viele Plätze sind besetzt und wer ist am Zug?“. Bei Browsern mit einer Vorschau hilft die [Testanleitung von Chrome](https://developer.chrome.com/docs/ai/webmcp?hl=de#local_webmcp).

## Wiederanlauf des Hosts

Der Host sichert den vollständigen Spielstand in `orbitrennen-partien-v1`, Objektspeicher `partien`. Eine Transaktion ersetzt genau einen Stand. Die App fordert strikte Dauerhaftigkeit an, sofern der Browser die Option unterstützt. Sie wartet auf den Abschluss der Transaktion, bevor sie die betreffende Revision an die Gäste sendet. Solange die erste Sicherung nicht möglich ist, weist ein sichtbarer Hinweis auf den Betrieb im Arbeitsspeicher hin. Schlägt eine spätere Aktualisierung fehl, wird die Partie unterbrochen und der vorherige Stand bleibt zur Prüfung verfügbar.

Web Locks sperren jede laufende Sicherung für andere Tabs. Ohne diese API gilt ein erneuerter Besitzvermerk mit 30 Sekunden Laufzeit. Beim Schreiben wird der Besitz innerhalb der Transaktion geprüft. Beim Fortsetzen prüft die App Format, Phase, Sitzplatz und Zustand. Eine unlesbare Kopie bleibt zur bewussten Löschung erhalten. Der Host baut neue Verbindungen auf, die ursprünglichen Plätze werden über die Anmeldedaten aus den Gast-Tabs zugeordnet. Die Gäste erhalten weiterhin nur ihre jeweilige Ansicht.

Die Sicherung enthält vertrauliche Raum- und Sitzdaten. Ein Browserprofil ist eine Vertrauensgrenze. WebRTC-Zustand, offene Verbindungen und TURN-Passwörter werden nicht gesichert. Eine Sicherung auf demselben Gerät schützt nur, solange der Browser die Website-Daten behält.

## Grafik und Steuerung · 26. Dezember 2026

Das Spielbrett und der Projektlink bleiben auf der Seite des Displayausschnitts erreichbar. Safari grenzt die Breite direkt auf den sicheren Bereich ein. Bei der Prüfung im iPhone-Simulator blieben dadurch 734 von 852 CSS-Pixeln für die Seite. Die Größenregeln gehen von dieser nutzbaren Breite aus.

HTML-Schaltflächen halten den Tastaturfokus auf dem Brett. Die Vorschau liest den Regelzustand und ändert ihn erst bei einer bestätigten Aktion. Der Hintergrund bleibt von der Trefferfläche getrennt.

Würfeln und Ziehen bleiben getrennte Aktionen. Maus und Tastaturfokus können die Route vorab zeigen, ohne einen Zug auszuführen.

Die Umsetzung liegt in [`index.html`](../index.html), [`tests/verify.cjs`](../tests/verify.cjs).

Die [Vergleichsbilder und die Prüfschritte](../PROMPT.md#bildvergleich) gehören zur Dokumentation. Das Spiel lädt das GIF nie. Die Tests öffneten die HTML-Datei lokal und über HTTP in Chromium, Firefox und WebKit. Die schmale Ansicht ist eine Simulation.

Die Hinweise aus [Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) und [GameDev Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) wurden für die Reihenfolge der Prüfung genutzt. Erst eine Spielaktion ausführen, dann Eingabe und Rückmeldung getrennt beurteilen. Die vorhandenen Browserprüfungen übernehmen die Wiederholung. Dafür braucht die Spielseite keinen zusätzlichen Dienst.
