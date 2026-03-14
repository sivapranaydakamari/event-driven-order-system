const express = require("express");
const router = express.Router();
const pool = require("../db/mysql");
const { v4: uuidv4 } = require("uuid");

router.post("/", async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { user_id, items } = req.body;

    if (!user_id || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: "Invalid request body" });
    }

    const orderId = uuidv4();
    const eventId = uuidv4();

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO orders (id, user_id, items, status)
       VALUES (?, ?, ?, ?)`,
      [orderId, user_id, JSON.stringify(items), "PENDING"]
    );

    const eventPayload = {
      event_id: eventId,
      event_type: "OrderCreated",
      order_id: orderId,
      user_id,
      items,
      created_at: new Date().toISOString()
    };

    await connection.query(
      `INSERT INTO outbox_events
       (id, aggregate_type, aggregate_id, event_type, payload, processed)
       VALUES (?, ?, ?, ?, ?, false)`,
      [
        eventId,
        "order",
        orderId,
        "OrderCreated",
        JSON.stringify(eventPayload)
      ]
    );

    await connection.commit();

    res.status(202).json({
      order_id: orderId,
      status: "PENDING"
    });

  } catch (err) {
    await connection.rollback();
    console.error(err);

    res.status(500).json({
      error: "Failed to create order"
    });

  } finally {
    connection.release();
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM orders WHERE id = ?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = rows[0];

    res.json({
      order_id: order.id,
      user_id: order.user_id,
      items: order.items,
      status: order.status,
      created_at: order.created_at,
      updated_at: order.updated_at,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;