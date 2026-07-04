from flask import Flask, jsonify, render_template
from scapy.all import sniff, IP
from collections import Counter
import threading

app = Flask(__name__)

# Global traffic data
traffic_data = {
    "HTTP": 0,
    "DNS": 0,
    "TCP": 0,
    "UDP": 0,
    "ICMP": 0
}
packet_count = Counter()

# Packet processing function
def process_packet(packet):
    global traffic_data
    if IP in packet:
        proto = packet[IP].proto  # Get the protocol number

        if proto == 6:  # TCP
            traffic_data["TCP"] += 1
        elif proto == 17:  # UDP
            traffic_data["UDP"] += 1
        elif proto == 1:  # ICMP
            traffic_data["ICMP"] += 1

        # Check for specific protocols like DNS and HTTP
        if packet.haslayer("DNS"):
            traffic_data["DNS"] += 1
        if packet.haslayer("Raw") and b"HTTP" in packet["Raw"].load:
            traffic_data["HTTP"] += 1

        packet_count.update([proto])

# Sniffing function that will capture packets
def start_sniffing():
    sniff(filter="ip", prn=process_packet, store=False)

# Start sniffing in a separate thread
def start_sniffer_thread():
    thread = threading.Thread(target=start_sniffing)
    thread.daemon = True
    thread.start()

start_sniffer_thread()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/data")
def get_data():
    return jsonify({"traffic_data": traffic_data, "packet_count": dict(packet_count)})

if __name__ == "__main__":
    app.run(debug=True)
