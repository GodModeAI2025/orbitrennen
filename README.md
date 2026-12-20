# Orbitrennen

Drei Raketen. Eine Runde um den Planeten. Wer bringt seine Crew zuerst ins Ziel?

**[Jetzt im Browser spielen](https://godmodeai2025.github.io/orbitrennen/)** · Für zwei bis vier Personen einschließlich Host

[![Titelbild von Orbitrennen](vorschau.jpg)](https://godmodeai2025.github.io/orbitrennen/)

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

## Verbindung und Datenschutz

Wenn die Verbindung ausfällt, pausiert die Runde. Der Gast kann im selben Tab erneut verbinden oder mit derselben Einladung zurückkehren. Bleibt ein Platz leer, kann der Host die Runde beenden und den Warteraum neu öffnen. Wird der Host-Tab geschlossen oder neu geladen, endet der Raum. Die Partie wird nicht dauerhaft gespeichert.

Im Menü **Browser testen** kannst du Grafik und lokale Datenübertragung prüfen. Ob die Geräte in zwei verschiedenen Netzen einander erreichen, zeigt erst die gemeinsame Partie.

[Technik, Grenzen und WebMCP](docs/ARCHITEKTUR.md) · [Prüfungen ausführen](docs/TESTS.md) · [Hinweise zu eingebetteten Komponenten](THIRD_PARTY.txt)
