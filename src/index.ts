import { getJob, markJobDone, markJobFailed } from "./db/client.js";
import { buildOutputBlobPath, downloadBlob, uploadBlob } from "./storage/blobClient.js";
import { alreadyProcessed } from "./idempotency.js";
import { startConsuming, JobMessage } from "./queue/serviceBusConsumer.js";
import { getTool, registerTool } from "./tools/registry.js";
import { imageConvert } from "./tools/imageConvert.js";

registerTool("image-convert", imageConvert);

async function handleJob({ job_id }: JobMessage): Promise<void> {
  const job = await getJob(job_id);
  if (job === null) {
    console.warn(`job ${job_id} not found, dropping`);
    return;
  }

  if (alreadyProcessed(job)) {
    console.log(`job ${job_id} already ${job.status}, skipping`);
    return;
  }

  const tool = getTool(job.tool);
  if (tool === undefined) {
    await markJobFailed(job.id, `unknown tool: ${job.tool}`);
    return;
  }

  try {
    const input = await downloadBlob("uploads", job.source_blob_path);
    const { output, contentType } = await tool.execute(input, { from: job.from_format, to: job.to_format });

    const outputPath = buildOutputBlobPath(job.source_blob_path, job.to_format);
    await uploadBlob("outputs", outputPath, output, contentType, `output.${job.to_format}`);
    await markJobDone(job.id, outputPath);
    console.log(`job ${job_id} done -> outputs/${outputPath}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(job.id, message);
    throw err;
  }
}

startConsuming(handleJob);

process.on("SIGTERM", () => {
  console.log("SIGTERM received, exiting");
  process.exit(0);
});
