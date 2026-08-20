import { ServiceBusClient, ServiceBusReceivedMessage } from "@azure/service-bus";
import { config } from "../config.js";

export interface JobMessage {
  job_id: string;
}

function parseBody(raw: unknown): JobMessage {
  if (typeof raw === "string") return JSON.parse(raw) as JobMessage;
  if (Buffer.isBuffer(raw)) return JSON.parse(raw.toString("utf-8")) as JobMessage;
  return raw as JobMessage;
}

export function startConsuming(handleJob: (message: JobMessage) => Promise<void>): void {
  const client = new ServiceBusClient(config.serviceBusConnectionString);
  const receiver = client.createReceiver(config.queueName, { receiveMode: "peekLock" });

  receiver.subscribe(
    {
      processMessage: async (msg: ServiceBusReceivedMessage) => {
        try {
          await handleJob(parseBody(msg.body));
          await receiver.completeMessage(msg);
        } catch (err) {
          console.error("job failed, abandoning for redelivery:", err);
          await receiver.abandonMessage(msg);
        }
      },
      processError: async (err) => console.error("receiver error:", err),
    },
    { autoCompleteMessages: false }
  );

  console.log(`worker listening on queue "${config.queueName}"`);
}
