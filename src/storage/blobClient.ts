import { BlobServiceClient } from "@azure/storage-blob";
import { config } from "../config.js";

const serviceClient = BlobServiceClient.fromConnectionString(config.azureStorageConnectionString);

export async function downloadBlob(container: string, blobPath: string): Promise<Buffer> {
  const blobClient = serviceClient.getContainerClient(container).getBlobClient(blobPath);
  return blobClient.downloadToBuffer();
}

export async function uploadBlob(
  container: string,
  blobPath: string,
  data: Buffer,
  contentType: string,
  downloadFilename?: string
): Promise<void> {
  const blockBlobClient = serviceClient.getContainerClient(container).getBlockBlobClient(blobPath);
  await blockBlobClient.uploadData(data, {
    blobHTTPHeaders: {
      blobContentType: contentType,
      // Makes the browser actually download the file (not just open it inline)
      // when the frontend links straight to the SAS url with an <a download>.
      blobContentDisposition: downloadFilename ? `attachment; filename="${downloadFilename}"` : undefined,
    },
  });
}

export function buildOutputBlobPath(sourceBlobPath: string, toFormat: string): string {
  return sourceBlobPath.replace(/\/[^/]+$/, `/output.${toFormat}`);
}
