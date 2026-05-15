import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);
function getColorByNivel(nivel) {
  switch (nivel) {
    case "Previo al Inicio":
      return "rgba(239, 68, 68, 0.7)";
    case "En Inicio":
      return "rgba(249, 115, 22, 0.7)";
    case "En Proceso":
      return "rgba(234, 179, 8, 0.7)";
    case "Adecuado":
      return "rgba(34, 197, 94, 0.7)";
    default:
      return "rgba(59, 130, 246, 0.7)";
  }
}

export default function ReporteBarChart({ data = [] }) {
    const labels = data.map((item) => item.label);
    const valores = data.map((item) => item.value);
    const niveles = data.map((item) => item.nivel);
    const colores = data.map((item) => getColorByNivel(item.nivel));

    const chartData = {
      labels,
      datasets: [
        {
          label: "Promedio",
          data: valores,
          backgroundColor: colores,
          borderRadius: 8,
        },
      ],
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "nearest",
        intersect: true,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: true,
          callbacks: {
            title: function (tooltipItems) {
              return tooltipItems[0].label;
            },
            label: function (context) {
              const index = context.dataIndex;
              return [
                `Nivel: ${niveles[index]}`,
                `Promedio: ${context.raw}%`,
              ];
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: function (value) {
              return `${value}%`;
            },
          },
        },
        x: {
          ticks: {
            maxRotation: 0,
            minRotation: 0,
          },
        },
      },
    };

    return (
      <div className="h-[350px] w-full">
        <Bar data={chartData} options={options} />
      </div>
    );
  }