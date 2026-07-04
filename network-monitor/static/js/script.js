document.addEventListener("DOMContentLoaded", function () {
    const protocolCtx = document.getElementById("protocolChart").getContext("2d");
    const packetCtx = document.getElementById("packetChart").getContext("2d");

    // Initial charts
    const protocolChart = new Chart(protocolCtx, {
        type: "bar",
        data: {
            labels: ["HTTP", "DNS", "TCP", "UDP", "ICMP"],
            datasets: [{
                label: "Protocol Usage",
                data: [0, 0, 0, 0, 0],
                backgroundColor: ["#007BFF", "#28A745", "#FFC107", "#DC3545", "#6C757D"]
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    const packetChart = new Chart(packetCtx, {
        type: "doughnut",
        data: {
            labels: [],
            datasets: [{
                label: "Packet Count",
                data: [],
                backgroundColor: ["#007BFF", "#28A745", "#FFC107", "#DC3545", "#6C757D"]
            }]
        }
    });

    // Fetch data from the backend
    async function fetchData() {
        const response = await fetch("/data");
        const data = await response.json();

        // Update Protocol Chart
        protocolChart.data.datasets[0].data = [
            data.traffic_data.HTTP,
            data.traffic_data.DNS,
            data.traffic_data.TCP,
            data.traffic_data.UDP,
            data.traffic_data.ICMP
        ];
        protocolChart.update();

        // Update Packet Chart
        packetChart.data.labels = Object.keys(data.packet_count);
        packetChart.data.datasets[0].data = Object.values(data.packet_count);
        packetChart.update();
    }

    // Fetch data every 2 seconds
    setInterval(fetchData, 2000);
});
