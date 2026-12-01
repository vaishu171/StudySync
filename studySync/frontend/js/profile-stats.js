// const ctx = document.getElementById("weekChart").getContext("2d");

const weekChart = new Chart(ctx, {
  type: "bar",
  data: {
    labels: ["Tasks", "Quizzes", "Exams", "Focus Timer"],
    datasets: [
      {
        label: "Completed / Total (This Week)",
        data: [0, 0, 0, 0],
        backgroundColor: ["#06d6a0", "#118ab2", "#ffd166", "#ef476f"],
      },
    ],
  },
  options: {
    responsive: true,
    plugins: { legend: { display: true, position: "bottom" } },
    scales: { y: { beginAtZero: true } },
  },
});

// 🔁 Fetch data from multiple modules and update chart
async function updateChartData() {
  try {
    // Fetch from your backend endpoints
    const [tasksRes, quizRes, examRes, focusRes] = await Promise.all([
      fetch("http://localhost:5000/api/tasks/weekly"),
      fetch("http://localhost:5000/api/quizzes/weekly"),
      fetch("http://localhost:5000/api/exams/weekly"),
      fetch("http://localhost:5000/api/focus/weekly"),
    ]);

    const tasks = await tasksRes.json();
    const quizzes = await quizRes.json();
    const exams = await examRes.json();
    const focus = await focusRes.json();

    // 🧠 Expected format from each API:
    // { completed: number, total: number }

    // Calculate progress for each module
    const taskProgress = tasks.completed / (tasks.total || 1);
    const quizProgress = quizzes.completed / (quizzes.total || 1);
    const examProgress = exams.completed / (exams.total || 1);
    const focusProgress = focus.minutes / (focus.goal || 1); // minutes studied vs goal

    // Update chart
    weekChart.data.datasets[0].data = [
      Math.round(taskProgress * 100),
      Math.round(quizProgress * 100),
      Math.round(examProgress * 100),
      Math.round(focusProgress * 100),
    ];

    weekChart.data.datasets[0].label = "Weekly Completion (%)";
    weekChart.update();
  } catch (err) {
    console.error("Error updating chart:", err);
  }
}

// Fetch data immediately
updateChartData();

// 🔄 Refresh chart every 10 seconds for real-time updates
setInterval(updateChartData, 10000);
