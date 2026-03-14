require("dotenv").config();
const express = require("express");

const orderRoutes = require("./routes/orders");
const startOutboxWorker = require("./outboxWorker");
const { connectProducer } = require("./kafka/producer");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  res.send("OK");
});

app.use("/api/orders", orderRoutes);

const PORT = process.env.PORT || 8080;

async function connectKafkaWithRetry(retries = 10) {

  while (retries) {
    try {

      await connectProducer();
      console.log("Kafka connected");

      return;

    } catch (err) {

      console.log("Kafka not ready, retrying...", retries);
      retries--;

      await new Promise(res => setTimeout(res, 5000));
    }
  }

  throw new Error("Kafka connection failed");
}

async function startServer() {

  await connectKafkaWithRetry();

  startOutboxWorker();

  app.listen(PORT, () => {
    console.log(`Order Service running on port ${PORT}`);
  });
}

startServer();