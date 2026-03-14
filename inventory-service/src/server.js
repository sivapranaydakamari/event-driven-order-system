const startConsumer = require("./kafka/consumer");
const { connectProducer } = require("./kafka/producer");

async function start() {

    console.log("Inventory Service starting...");

    let retries = 10;

    while (retries) {
        try {
            await connectProducer();
            await startConsumer();
            console.log("Kafka connected");
            break;
        } catch (err) {
            console.log("Kafka not ready, retrying...", retries);
            retries -= 1;
            await new Promise(res => setTimeout(res, 5000));
        }
    }
}

start();