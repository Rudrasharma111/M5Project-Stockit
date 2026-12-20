export interface GoogleMapsApi {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => unknown;
  Marker: new (opts: Record<string, unknown>) => unknown;
}

type MapsWindow = Window & {
  google?: { maps?: GoogleMapsApi };
  gm_authFailure?: () => void;
};

let loadPromise: Promise<GoogleMapsApi> | null = null;

export function loadGoogleMaps(apiKey: string): Promise<GoogleMapsApi> {
  const win = window as MapsWindow;
  if (win.google?.maps) return Promise.resolve(win.google.maps);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (win.google?.maps) resolve(win.google.maps);
      else reject(new Error("Google Maps loaded without maps API."));
    };
    script.onerror = () => {
      loadPromise = null;
      reject(
        new Error(
          "Could not load Google Maps. Check NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and your internet connection.",
        ),
      );
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}