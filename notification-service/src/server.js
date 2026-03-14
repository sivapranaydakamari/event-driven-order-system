const startConsumer = require("./kafka/consumer");

async function start() {

  console.log("Notification Service starting...");

  let retries = 10;

  while (retries) {

    try {

      await startConsumer();

      console.log("Kafka connected");

      break;

    } catch (err) {

      console.log("Kafka not ready, retrying...", retries);

      retries--;

      await new Promise(res => setTimeout(res, 5000));
    }

  }

}

start();