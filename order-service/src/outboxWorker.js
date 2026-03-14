const pool = require("./db/mysql");
const { publishEvent } = require("./kafka/producer");

async function processOutbox() {

  try {

    const [events] = await pool.query(
      `SELECT * FROM outbox_events WHERE processed = false LIMIT 10`
    );

    for (const event of events) {

      const payload = typeof event.payload === "string"
        ? JSON.parse(event.payload)
        : event.payload;

      await publishEvent("order-created", payload);

      await pool.query(
        `UPDATE outbox_events
         SET processed = true
         WHERE id = ?`,
        [event.id]
      );

      console.log("Event published:", event.id);
    }

  } catch (err) {
    console.error("Outbox worker error:", err);
  }

}

function startOutboxWorker() {
  console.log("Outbox worker started");
  setInterval(processOutbox, 5000);
}

module.exports = startOutboxWorker;