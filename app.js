const TIPOS = ["naranja", "azul", "rosa", "verde", "violeta"];
const COLORES = ["#e34a33", "#1f78b4", "#f781bf", "#33a02c", "#6a3d9a"];

let graficoTratamiento;
let graficoControl;

function generarMuestra(n) {
  const individuos = [];

  const nNaranja = Math.round(n * 0.2);
  const nAzul = Math.round(n * 0.1);
  const nRosa = Math.round(n * 0.2);
  const nVerde = Math.round(n * 0.3);
  const nVioleta = n - nNaranja - nAzul - nRosa - nVerde;

  for (let i = 0; i < nNaranja; i += 1) individuos.push(0);
  for (let i = 0; i < nAzul; i += 1) individuos.push(1);
  for (let i = 0; i < nRosa; i += 1) individuos.push(2);
  for (let i = 0; i < nVerde; i += 1) individuos.push(3);
  for (let i = 0; i < nVioleta; i += 1) individuos.push(4);

  return individuos;
}

function asignarTratamiento(individuos) {
  const tratamiento = [];
  const control = [];

  individuos.forEach((tipo) => {
    if (Math.random() < 0.5) {
      tratamiento.push(tipo);
    } else {
      control.push(tipo);
    }
  });

  return { tratamiento, control };
}

function contarTipos(grupo) {
  const conteos = new Array(TIPOS.length).fill(0);

  grupo.forEach((tipo) => {
    conteos[tipo] += 1;
  });

  return conteos;
}

function maximoY(n) {
  return Math.max(n / 3 + 0.15 * n, 10);
}

const pluginEtiquetas = {
  id: "etiquetasBarras",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    const valores = chart.data.datasets[0].data;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#111111";
    ctx.font = "bold 12px Arial";

    valores.forEach((valor, indice) => {
      const barra = meta.data[indice];
      if (!barra || valor <= 0) return;
      ctx.fillText(String(valor), barra.x, barra.y - 4);
    });

    ctx.restore();
  }
};

function crearConfig(conteos, yMax) {
  return {
    type: "bar",
    data: {
      labels: TIPOS,
      datasets: [
        {
          data: conteos,
          backgroundColor: COLORES,
          borderColor: "#ffffff",
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.parsed.y} individuos`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: "#333333"
          }
        },
        y: {
          beginAtZero: true,
          max: yMax,
          ticks: {
            color: "#333333"
          },
          title: {
            display: true,
            text: "conteo",
            color: "#333333"
          },
          grid: {
            color: "#dddddd"
          }
        }
      }
    },
    plugins: [pluginEtiquetas]
  };
}

function actualizarAsignacion() {
  const slider = document.getElementById("sample-size");
  const n = Number(slider.value);

  document.getElementById("sample-size-value").textContent = String(n);

  const muestra = generarMuestra(n);
  const { tratamiento, control } = asignarTratamiento(muestra);

  const conteosTratamiento = contarTipos(tratamiento);
  const conteosControl = contarTipos(control);

  const yMax = maximoY(n);

  graficoTratamiento.data.datasets[0].data = conteosTratamiento;
  graficoTratamiento.options.scales.y.max = yMax;
  graficoTratamiento.update();

  graficoControl.data.datasets[0].data = conteosControl;
  graficoControl.options.scales.y.max = yMax;
  graficoControl.update();

  document.getElementById("treatment-n").textContent = `n_e = ${tratamiento.length}`;
  document.getElementById("control-n").textContent = `n_c = ${control.length}`;
}

function iniciarGraficos() {
  const nInicial = Number(document.getElementById("sample-size").value);
  const muestraInicial = generarMuestra(nInicial);
  const { tratamiento, control } = asignarTratamiento(muestraInicial);
  const yMax = maximoY(nInicial);

  graficoTratamiento = new Chart(
    document.getElementById("treatment-chart"),
    crearConfig(contarTipos(tratamiento), yMax)
  );

  graficoControl = new Chart(
    document.getElementById("control-chart"),
    crearConfig(contarTipos(control), yMax)
  );
}

document.addEventListener("DOMContentLoaded", () => {
  iniciarGraficos();
  actualizarAsignacion();

  const slider = document.getElementById("sample-size");
  const botonNuevaAsignacion = document.getElementById("reassign-btn");

  slider.addEventListener("input", actualizarAsignacion);
  botonNuevaAsignacion.addEventListener("click", actualizarAsignacion);
});
