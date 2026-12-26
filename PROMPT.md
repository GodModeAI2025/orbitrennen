# Projektauftrag für Orbitrennen

Bringe alle drei Raketen einer Farbe um den Planeten. Zeige die Flugbahn vor der Entscheidung. Erhalte Regeln, Spielstände und vorhandene Spielarten. Nutze die bestehende Darstellung und Eingabesteuerung. Zeige die nächste Aktion vor dem Auslösen und gib nach der Eingabe eine sichtbare Rückmeldung.

## Bedienung

Tab zum Würfel · Pfeile wechseln die Rakete · Enter oder Leertaste bestätigen

In die Mitte zum Würfeln tippen. Eine leuchtende Rakete oder ihre Nummer zum Fliegen antippen.

## Was sich im Spiel gezeigt hat

Würfeln und Ziehen bleiben getrennte Aktionen. Maus und Tastaturfokus können die Route vorab zeigen, ohne einen Zug auszuführen.

Sternspitzen und der Lichtrand am Planeten heben sich vom Gasnebel ab. Die Felder der Bahn haben eine gewölbte Oberfläche.

## Wiederholbare Prüfung

Prüfe auch das Querformat mit der Safari-Leiste und dem Displayausschnitt auf beiden Seiten. Das Spielbrett und der Projektlink bleiben auf der Seite des Displayausschnitts erreichbar.

Würfeln, eine spielbare Rakete fokussieren und die angezeigte Flugbahn kontrollieren. Die Aktion ausführen und alle drei Raketen bis ins Ziel bringen.

Mit eingerichteter Testumgebung laufen `node tests/verify.cjs chromium`, `node tests/verify.cjs webkit`, `node tests/multiplayer.cjs`. Die [Architektur](docs/ARCHITEKTUR.md) nennt die verwendeten Bausteine und die Grenzen der Prüfung.

## Bildvergleich

Bild 3 von 12 im selben Ablauf. [Spielszene als GIF ansehen](bilder/spiel.gif).

| Vorher | Nachher |
| --- | --- |
| ![Orbitrennen vor der Änderung](bilder/steuerung-vorher.jpg) | ![Orbitrennen nach der Änderung](bilder/steuerung-nachher.jpg) |
