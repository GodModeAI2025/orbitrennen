# Orbitrennen

Drei Raketen. Eine Runde um den Planeten. Wer bringt seine Crew zuerst ins Ziel?

[**Spielszene als GIF** · 5,4 s](bilder/spiel.gif) · [Vorher und nachher](PROMPT.md#bildvergleich) · [Steuerung](PROMPT.md#bedienung) · [Architektur](docs/ARCHITEKTUR.md)

**[Jetzt im Browser spielen](https://godmodeai2025.github.io/orbitrennen/)** · Für zwei bis vier Personen einschließlich Host

[![Titelbild von Orbitrennen](vorschau.jpg)](https://godmodeai2025.github.io/orbitrennen/)

## Ton und Bewegung

Das Rasseln verrät keine Augenzahl. Du hörst die Landung, den Bonus einer Sechs, Starts, Treffer und die Ankunft im Ziel. Im Startbild ziehen Sternschnuppen vorbei.

Der Lautsprecher im Spielmenü schaltet den Ton in diesem Tab ein und aus. Zu Beginn ist er aus. Mit dem Pausensymbol hältst du die Hintergrundanimation an. Bei aktivierter Systemeinstellung „Bewegung reduzieren“ bleibt das Startbild ruhig.

Während des Wurfs dreht sich ein Würfel mit neutralen Sternen. Die Augenzahl und die möglichen Ziele erscheinen gemeinsam, auch bei den Gästen. Bei einem blockierten Wurf wechselt die Crew ebenfalls erst dann. Der Host sichert den Wurf bereits während der Drehung, sofern der Browser das Speichern zulässt.

## Einen Raum eröffnen

1. Wähle **Raum erstellen** und gib deinen Spielnamen ein. Bestimme die Zahl der Plätze. Du zählst mit.
2. Wähle **Direkt** oder **Relay** und öffne den Raum. Lass den Host-Tab offen.
3. Teile den Link, den QR-Code oder den Raumcode privat. Gäste öffnen den Link oder wählen **Mit Code beitreten**. Erst **Beitreten** startet die Verbindung.
4. Sobald alle Plätze besetzt sind, klickst du auf **Partie starten**. Für eine Revanche stimmen nach dem Ende alle zu.

**Direkt** verwendet WebRTC. PeerJS Cloud und Google STUN vermitteln die Verbindung. Wer einen eigenen TURN-Server betreibt, kann ihn optional eintragen. Kommt keine Verbindung zustande, schließt der Host den Raum und erstellt mit **Relay** einen neuen. Die neue Einladung enthält eine längere Adresse. Am bequemsten ist der Link. Für Relay benötigt ihr WebAssembly und einen erreichbaren öffentlichen Dienst von n0.

## Am selben Gerät und offline

Speichere auf der Spielseite unter **Regeln → Ohne Internet spielen** die HTML-Datei oder lade `index.html` aus diesem Repository. Öffne sie im aktuellen Browser und wähle **Am Gerät** oder **Gegen Computer**. Du brauchst weder ein Konto noch eine Installation. Das Titelbild, die Schriften, die Regeln und der Computergegner stecken in der Datei. Das separate Vorschaubild dient zum Teilen des Links.

Wähle zu Beginn zwei, drei oder vier Plätze. Während der Partie kannst du direkt auf den zentralen Würfel und die Raketen tippen. Dieselben Aktionen stehen als große Tasten unter dem Spielfeld bereit.

Tab wechselt zwischen Würfel, Spielfeld und Aktionen. Die Pfeiltasten wechseln im Feld zwischen den Raketen. Enter und Leertaste bestätigen. Escape schließt Dialoge. Der Ton ist am Anfang aus.

## Spielregeln

### Zwei bis vier Crews

Jede Crew hat drei nummerierte Raketen. Koralle beginnt. Würfle und tippe auf eine leuchtende Rakete oder ihre Nummer. Folge den Pfeilen im Uhrzeigersinn einmal um den Planeten.

### Raus aus dem Hangar

Ist keine deiner Raketen auf dem Ring, darfst du mit jeder Zahl starten. Sonst brauchst du eine Eins oder Sechs. Das Pfeilfeld zählt als erster Schritt. Nach einer gezogenen Sechs würfelst du erneut. Ohne freies Ziel wird dein Zug automatisch übersprungen.

### Überholen und schlagen

Du darfst Raketen überspringen. Auf einer eigenen Rakete darfst du nicht landen. Triffst du eine fremde Rakete, kehrt sie in ihren Hangar zurück. Die vier Sterne schützen jede dort stehende Rakete und sind dann für alle anderen gesperrt.

### Punktlandung

Nach 32 Feldern biegst du vor deinem Pfeil auf die drei Zielfelder deiner Farbe ab. Du darfst freie Zielfelder nutzen und im Ziel vorrücken, aber nicht über das letzte Feld hinausfliegen. Wer alle drei Raketen ins Ziel bringt, gewinnt.

## Nach einem Tab-Absturz

1. Der Host öffnet dieselbe Seite im selben Browserprofil. Bei der heruntergeladenen Datei verwende den ursprünglichen Speicherort.
2. Unter **Partie fortsetzen** oder **Gesicherte Partien** wählt der Host die passende Sicherung und dann **Fortsetzen**. Das funktioniert auch im lokalen Spiel.
3. Im Direktspiel gilt die bisherige Einladung weiter. Bei Relay teilt der Host den neuen Link über **Raum**. Die Gäste verwenden **Mit Code beitreten** in ihren bisherigen Tabs. Eigene TURN-Zugangsdaten gibst du bei Bedarf erneut ein.

Ab Spielbeginn speichert der Host bestätigte Stände in der lokalen IndexedDB. Der Warteraum und eine gerade erst ausgewählte Aktion gehören nicht dazu. Bei einem Speicherfehler beachte den Hinweis auf dem Bildschirm. Solange dein Browser die Partie nur im Arbeitsspeicher hält, gibt es keine Absturzsicherung.

Die Sicherung enthält Spielnamen, Spielstand und die reservierten Plätze. Wer das Browserprofil nutzen kann, kann die Partie aufrufen. **Zum Menü** mit bestätigtem Verlassen beendet die Partie und entfernt ihre Sicherung. Einzelne gespeicherte Partien lassen sich nach Rückfrage löschen. Löschen der Website-Daten oder Verlust des Geräts kann alle Stände entfernen. Es gibt keine Sicherung auf einem Server.

## Verbindung und Datenschutz

Wenn die Verbindung ausfällt, pausiert die Runde. Der Gast kann im selben Tab erneut verbinden oder mit derselben Einladung zurückkehren. Bleibt ein Platz leer, kann der Host die Runde beenden und den Warteraum neu öffnen. Ein geschlossener Host-Tab unterbricht die Verbindung. Anschließend kann der Host die gesicherte Partie fortsetzen.

Im Menü **Browser testen** kannst du Grafik und lokale Datenübertragung prüfen. Ob die Geräte in zwei verschiedenen Netzen einander erreichen, zeigt erst die gemeinsame Partie.

[Technik, Grenzen und WebMCP](docs/ARCHITEKTUR.md) · [Prüfungen ausführen](docs/TESTS.md) · [Hinweise zu eingebetteten Komponenten](THIRD_PARTY.txt)

## Quellen und Lizenzen

Über **Quellen & Lizenzen** findest du die Lizenztexte auch in der heruntergeladenen HTML-Datei. Das [Quellenverzeichnis](docs/QUELLEN.md) trennt eingebettete Bestandteile, Referenzen, Dienste und Prüfwerkzeuge. Die [Testanleitung](docs/TESTS.md) erklärt die Prüfungen zur Wiederherstellung und zur Offline-Ansicht.
