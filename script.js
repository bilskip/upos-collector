let map = new maplibregl.Map({
  style: "https://tiles.openfreemap.org/styles/liberty",
  center: [18.0069, 53.2308],
  zoom: 7,
  container: "map",
});

const markerEl = document.createElement("div");
markerEl.className = "user-car-marker";

const cta = document.querySelector(".cta");

cta.addEventListener("click", (e) => {
  if (e.target.getAttribute("type") === "start") {
    /** On start */
    start();
  } else {
    /** On stop */
    stop();
  }
});

let geolocationId;

let positions = [];
let marker;

function start() {
  cta.setAttribute("type", "stop");

  marker = new maplibregl.Marker({
    color: "oklch(62.3% 0.214 259.815)",
  })
    .setLngLat([0, 0])
    .addTo(map);

  geolocationId = navigator.geolocation.watchPosition(
    (position) => {
      positions.push(position.toJSON());
      const { latitude, longitude } = position.coords;
      marker.setLngLat([longitude, latitude]);
      map.easeTo({
        center: [longitude, latitude],
        zoom: 13,
      });
    },
    (error) => {
      console.error(error);
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 5000,
    }
  );
}

function stop() {
  cta.setAttribute("type", "start");
  if (marker) {
    marker.remove();
    marker = undefined;
  }
  console.log(positions);
  saveReadingsToJson();

  if (geolocationId) {
    navigator.geolocation.clearWatch(geolocationId);
    geolocationId = undefined;
  }
  positions = [];
}

function saveReadingsToJson() {
  const dataToSave = { result: positions };

  const jsonString = JSON.stringify(dataToSave, null, 2);

  const blob = new Blob([jsonString], {
    type: "application/json;charset=utf-8;",
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `upos_collector_${timestamp}.json`;

  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();

  URL.revokeObjectURL(link.href);

  console.log(`Próba zapisu pliku: ${filename}`);
}
