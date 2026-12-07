export function cameraErrorMessage(error) {
  switch (error?.name) {
    case 'SecurityError': return 'Die Kamera braucht eine sichere Verbindung. Öffne IRO über HTTPS (lokal: localhost).';
    case 'NotAllowedError': case 'PermissionDeniedError':
      return 'Der Kamerazugriff ist nicht erlaubt. Erlaube die Kamera in den Website-Einstellungen von Safari und versuche es erneut.';
    case 'NotFoundError': case 'DevicesNotFoundError': return 'Keine Kamera gefunden. Öffne IRO auf einem Gerät mit Kamera.';
    case 'NotReadableError': case 'TrackStartError': return 'Die Kamera ist gerade nicht verfügbar. Schliesse andere Kamera-Apps und versuche es erneut.';
    case 'OverconstrainedError': return 'Diese Kamera unterstützt die Anfrage nicht. Versuche es mit einer anderen Kamera oder einem anderen Browser.';
    case 'NotSupportedError': return 'Dieser Browser unterstützt den Kamerazugriff nicht. Öffne IRO direkt in Safari oder einem aktuellen Browser.';
    case 'AbortError': return 'Der Kamerastart wurde unterbrochen. Versuche es erneut.';
    case 'CameraEndedError': return 'Die Kameraverbindung wurde unterbrochen. Starte die Kamera erneut.';
    default: return 'Die Kamera konnte nicht gelesen werden. Starte sie erneut und prüfe den Kamerazugriff.';
  }
}
