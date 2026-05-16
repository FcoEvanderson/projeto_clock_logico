// =========================
// scripts.js
// =========================

// CLOCK DIGITAL
function updateClock() {

  const now = new Date();

  const hours =
    String(now.getHours()).padStart(2, "0");

  const minutes =
    String(now.getMinutes()).padStart(2, "0");

  const seconds =
    String(now.getSeconds()).padStart(2, "0");

  document.getElementById(
    "digitalClock"
  ).innerText =
    `${hours}:${minutes}:${seconds}`;
}

setInterval(updateClock, 1000);

updateClock();


// =========================
// UTILIDADES
// =========================

function timeToMinutes(time) {

  const [h, m] = time.split(":").map(Number);

  return h * 60 + m;
}

function minutesToTime(minutes) {

  minutes =
    ((minutes % 1440) + 1440) % 1440;

  const h =
    Math.floor(minutes / 60);

  const m =
    minutes % 60;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}


// =========================
// BERKELEY
// =========================

document
  .getElementById("syncButton")
  .addEventListener("click", synchronize);


function synchronize() {

  // RELÓGIOS
  const server =
    timeToMinutes(
      document.getElementById("serverTime").value
    );

  const c1 =
    timeToMinutes(
      document.getElementById("client1Time").value
    );

  const c2 =
    timeToMinutes(
      document.getElementById("client2Time").value
    );

  const c3 =
    timeToMinutes(
      document.getElementById("client3Time").value
    );

  const clocks =
    [server, c1, c2, c3];

  // MÉDIA BERKELEY
  const average =
    Math.round(
      clocks.reduce((a, b) => a + b, 0)
      / clocks.length
    );

  // AJUSTES
  const adjustments = {
    servidor: average - server,
    cliente1: average - c1,
    cliente2: average - c2,
    cliente3: average - c3
  };

  renderAdjustments(
    average,
    adjustments
  );

  // EVENTOS
  const events = [

    {
      client: "Cliente 1",
      original:
        timeToMinutes(
          document.getElementById("event1").value
        ),
      adjustment:
        adjustments.cliente1
    },

    {
      client: "Cliente 2",
      original:
        timeToMinutes(
          document.getElementById("event2").value
        ),
      adjustment:
        adjustments.cliente2
    },

    {
      client: "Cliente 3",
      original:
        timeToMinutes(
          document.getElementById("event3").value
        ),
      adjustment:
        adjustments.cliente3
    }
  ];

  // SEM SINCRONIZAÇÃO
  const originalOrder =
    [...events]
      .sort((a, b) =>
        a.original - b.original
      );

  // COM BERKELEY
  const syncedOrder =
    [...events]
      .map(event => ({
        ...event,
        synced:
          event.original +
          event.adjustment
      }))
      .sort((a, b) =>
        a.synced - b.synced
      );

  renderQueue(
    originalOrder,
    syncedOrder
  );
}


// =========================
// RENDER TABELA AJUSTES
// =========================

function renderAdjustments(
  average,
  adjustments
) {

  const tbody =
    document.getElementById(
      "adjustmentsTable"
    );

  tbody.innerHTML = `
    <tr>
      <td>Hora Média</td>
      <td>${minutesToTime(average)}</td>
    </tr>

    <tr>
      <td>Servidor</td>
      <td class="${adjustments.servidor >= 0 ? 'positive' : 'negative'}">
        ${adjustments.servidor} min
      </td>
    </tr>

    <tr>
      <td>Cliente 1</td>
      <td class="${adjustments.cliente1 >= 0 ? 'positive' : 'negative'}">
        ${adjustments.cliente1} min
      </td>
    </tr>

    <tr>
      <td>Cliente 2</td>
      <td class="${adjustments.cliente2 >= 0 ? 'positive' : 'negative'}">
        ${adjustments.cliente2} min
      </td>
    </tr>

    <tr>
      <td>Cliente 3</td>
      <td class="${adjustments.cliente3 >= 0 ? 'positive' : 'negative'}">
        ${adjustments.cliente3} min
      </td>
    </tr>
  `;
}


// =========================
// RENDER FILA
// =========================

function renderQueue(
  originalOrder,
  syncedOrder
) {

  const tbody =
    document.getElementById(
      "queueTable"
    );

  let rows = "";

  for (let i = 0; i < originalOrder.length; i++) {

    rows += `
      <tr>

        <td>
          ${originalOrder[i].client}
          (${minutesToTime(originalOrder[i].original)})
        </td>

        <td>
          ${syncedOrder[i].client}
          (${minutesToTime(syncedOrder[i].synced)})
        </td>

      </tr>
    `;
  }

  tbody.innerHTML = rows;
}


// =========================
// THREE JS
// =========================

const scene = new THREE.Scene();

const camera =
  new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

const renderer =
  new THREE.WebGLRenderer({
    canvas:
      document.getElementById("bg"),
    alpha: true
  });

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

camera.position.z = 5;


// PARTICLES
const particlesGeometry =
  new THREE.BufferGeometry();

const particlesCount = 1500;

const posArray =
  new Float32Array(
    particlesCount * 3
  );

for (let i = 0; i < particlesCount * 3; i++) {

  posArray[i] =
    (Math.random() - 0.5) * 15;
}

particlesGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(posArray, 3)
);

const particlesMaterial =
  new THREE.PointsMaterial({
    size: 0.02
  });

const particlesMesh =
  new THREE.Points(
    particlesGeometry,
    particlesMaterial
  );

scene.add(particlesMesh);


// ANIMAÇÃO
function animate() {

  requestAnimationFrame(animate);

  particlesMesh.rotation.y += 0.0008;

  renderer.render(scene, camera);
}

animate();


// RESPONSIVO
window.addEventListener(
  "resize",
  () => {

    camera.aspect =
      window.innerWidth /
      window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );
  }
);