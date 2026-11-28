> Intended audience: developers encountering MQTT for the first time
> Reading time: 10 minutes
> Companion project: zhitan-ems-mini energy management system

---

## 1. What Is MQTT?

**MQTT (Message Queuing Telemetry Transport)**: a **lightweight IoT communication protocol**.

### An Everyday Analogy

| WeChat group | MQTT |
|-------|------|
| WeChat app | MQTT client (device/sensor) |
| WeChat server | MQTT broker |
| Group name | Topic |
| Sending a message | Publish |
| Reading messages in the group | Subscribe |

**The key difference**: MQTT runs on **devices** (electricity meters, sensors), while WeChat runs on **people's phones**.

---

## 2. Why Does IoT Use MQTT Everywhere?

| Protocol | Good fit | Drawback |
|------|---------|------|
| HTTP | Browsers accessing websites | Reconnects on every request, which drains power |
| WebSocket | Bidirectional communication | Still heavyweight |
| **MQTT** ⭐ | Devices reporting data | Sometimes blocked by firewalls |
| CoAP | Ultra-minimal devices | Small ecosystem |

MQTT was designed for **small payloads, low bandwidth, and unreliable networks**. Typical scenarios:
- 4G IoT SIM cards (data traffic is expensive)
- Battery-powered sensors (power saving)
- Factory floors with poor network coverage

---

## 3. How MQTT Works

### The Three Core Roles

```
         ┌─────────────────┐
         │   MQTT Broker   │   ← broker (the middleman)
         │  (message hub)  │
         └────────┬────────┘
                  │
       ┌──────────┼──────────┐
       │          │          │
       ▼          ▼          ▼
   Publisher    Publisher    Subscriber
   (meter)      (thermometer)(your backend)
   "send data"  "send data"  "receive data"
```

### Two Modes of Operation

| Mode | In plain terms | Good fit |
|------|---------|---------|
| **Pub/Sub** (publish/subscribe) | Like a WeChat official account: whoever subscribes gets whatever is published | Devices actively reporting data ⭐ |
| **Request/Response** | Ask a question and wait for the answer | Devices receiving control commands |

> **99% of IoT scenarios use Pub/Sub**.

---

## 4. What Does MQTT Data Look Like?

### A Minimal Message

```json
{
  "deviceCode": "DL_001",
  "voltage": 220.1,
  "current": 12.5,
  "power": 2.75,
  "time": "2026-06-29T10:00:00Z"
}
```

### Data Flow

```
Device → publishes to Topic:  device/ems/DL_001/data
     ↓
Broker (middleman)
     ↓
Backend subscribes to Topic:  device/ems/+/data
(+ is a wildcard that matches DL_001/DL_002/...)
     ↓
Backend receives the data → writes it to InfluxDB
```

### Topic Naming Convention (Common in Projects)

```
device/{productKey}/{deviceCode}/{dataType}
  ↓        ↓           ↓          ↓
device   ems         DL_001     data/property/event
```

---

## 5. Three Defining Features of MQTT

### 1. QoS (Quality of Service) — Delivery Guarantees

| Level | Name | Guarantee | Use case |
|------|------|------|------|
| **QoS 0** | At most once | Fire and forget; if it's lost, it's lost | Heartbeats, non-critical data |
| **QoS 1** | At least once | The peer must receive it; duplicates are possible | Meter readings ⭐ |
| **QoS 2** | Exactly once | Strictly no loss, no duplicates | Payment commands, critical control |

### 2. Retain — Get the Latest Value Even When Offline

When a new device comes online and subscribes to a topic, it **immediately receives the last message cached by the broker** (it doesn't have to wait for the next publish).

### 3. Last Will — Notification When a Device Drops Offline Unexpectedly

When a device loses power unexpectedly, the broker **automatically** publishes an "I'm down" message on the device's behalf.
→ The backend then knows: ah, this meter has failed.

---

## 6. Where MQTT Fits in This Project

### Overall Architecture

```
┌────────────────────────┐        ┌──────────────────────────┐
│  Device side (meter)   │        │  This project (backend)  │
│  ESP32 / Raspberry Pi  │  MQTT  │  zhitan-ems-mini         │
│                        │ ──────▶│                          │
│  Runs custom code,     │        │  Does not consume MQTT   │
│  samples the meter     │        │  directly; Netty broker  │
│  on a timer            │        │  does that work          │
└────────────────────────┘        └──────────────────────────┘
                                       │
                                       ▼
                            ┌────────────────────────┐
                            │  MQTT broker side      │
                            │  (a separate open-     │
                            │  source project)       │
                            │  zhitan-gateway or     │
                            │  noodle-mqtt-netty     │
                            └───────────┬────────────┘
                                       │ HTTP/MQTT
                                       ▼
                               writes to InfluxDB / MySQL
```

### Key Points

- This project, `zhitan-ems-mini-master`, **does not bundle an MQTT broker**.
- You need to **deploy a separate** open-source project, `zhitan-gateway` or `noodle-mqtt-netty`, to receive device data.
- `ProductEntity.java` in the project has these fields (product configuration):

```java
private String mqttAccount;    // MQTT account
private String mqttPassword;   // MQTT password
private String mqttSecret;     // MQTT secret
```

This shows that the project **can issue MQTT credentials to devices**, which the broker uses for authentication.

---

## 7. How It Relates to the Time-Series Database

```
Device (meter)
   │
   │ 1. Sends data over MQTT
   ▼
MQTT Broker
   │
   │ 2. Broker forwards the data
   ▼
Backend (Netty receiver / parser)
   │
   │ 3. Writes to the time-series database
   ▼
InfluxDB ← the time-series database from the previous article
   │
   │ 4. Frontend reads through the HTTP API
   ▼
Vue dashboard (live charts)
```

**MQTT handles "transport"; InfluxDB handles "storage"**. A clean division of labor.

---

## 8. Try MQTT in 5 Minutes

### Option 1: Install EMQX (Recommended, Most Popular)

EMQX is an open-source MQTT broker from China that is ready to use once downloaded:

```powershell
# Start with a single Docker command
docker run -d --name emqx -p 1883:1883 -p 18083:18083 emqx/emqx:latest
```

Visit http://127.0.0.1:18083 → default credentials `admin/public` → the dashboard appears.

### Option 2: Install Mosquitto (Lightest)

```powershell
# Windows
# Download: https://mosquitto.org/download/
# Start the service after installation
net start mosquitto
```

### Option 3: Use a Public Broker Online (Fastest, Zero Install)

```powershell
# Just use the public test.mosquitto.org
# Default port 1883, no account required
```

---

## 9. Testing Tools (MQTT Client Software)

| Tool | Platform | Rating |
|------|------|--------|
| **MQTTX** | Win/Mac/Linux | ⭐⭐⭐⭐⭐ Open source, from China, with a clean UI |
| MQTT Box | Chrome extension | ⭐⭐⭐ |
| Mosquitto CLI | Command line | ⭐⭐⭐ |

**MQTTX comes highly recommended**: https://mqttx.app/

### MQTTX in Three Steps

1. Open MQTTX → create a new connection → enter `test.mosquitto.org:1883` as the address → connect.
2. Create two tabs:
   - Tab A subscribes to the topic `test/topic`.
   - Tab B publishes to the topic `test/topic`, with the payload `Hello MQTT`.
3. Tab A receives the message immediately → **MQTT works** ✅

---

## 10. Advice for Beginners

### Five Things You Must Understand on Your First Encounter with MQTT

1. **3 roles**: Publisher (sends), Subscriber (receives), Broker (middleman)
2. **1 concept**: Topic (the equivalent of a group name)
3. **1 feature**: QoS (the delivery guarantee level)
4. **This project doesn't use MQTT directly**: the MQTT broker is a separate project (`zhitan-gateway`)
5. **Data flow**: device → MQTT → broker → backend → InfluxDB

### What You Don't Need to Know Up Front

- The MQTT packet format (the structure of CONNECT, PUBLISH, and SUBSCRIBE packets)
- SSL/TLS encryption
- Cluster deployment
- Bridging

### Suggested Learning Path

1. **Day 1**: Install EMQX and MQTTX, and get through the "three-step test".
2. **Day 2**: Read the five-minute tutorial at https://www.emqx.io/docs/zh/v5.0/
3. **Day 3**: Deploy `zhitan-gateway` in the project and watch how device data flows in.
4. **Day 4**: Trace the full lifecycle of a single device message in the code.

---

## 11. Three New Concepts Compared (All at Once)

| Concept | One-liner | Role in the project |
|------|-------|------------|
| **MQTT** | The protocol devices use to **transport** data | "Courier" |
| **InfluxDB** | The database that **stores** device data | "Warehouse" |
| **Redis** | The database used for backend **caching** | "Sticky notes" |

### The Full Data Flow

```
Device meter
   │ sends data over MQTT
   ▼
Broker (zhitan-gateway) ← courier station
   │
   ▼
Backend parses → stores in InfluxDB ← warehousing
   │
   ▼
Redis caches hot data ← sticky notes
   │
   ▼
Vue frontend renders it ← pickup
```

---

## Appendix A: Common Ports

| Port | Purpose |
|------|------|
| **1883** | MQTT default port (TCP) |
| **8883** | MQTT + SSL/TLS |
| **8083** | MQTT over WebSocket (for browsers) |
| **18083** | EMQX dashboard |

---

## Appendix B: Common Errors at a Glance

| Error | Cause | Fix |
|------|------|------|
| `Connection refused` | Broker not running | Start EMQX / Mosquitto |
| `Not authorized` | Wrong username or password | Check mqttAccount / mqttPassword |
| `Connection timeout` | Blocked by a firewall | Open port 1883 |
| `Topic not allowed` | ACL restriction | Configure the whitelist on the broker |

---

> Document version: v1.0
> Last updated: 2026-06-29
