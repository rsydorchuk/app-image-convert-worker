function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`missing required env var ${name}`);
  return value;
}

export const config = {
  databaseUrl: required("DATABASE_URL"),
  azureStorageConnectionString: required("AZURE_STORAGE_CONNECTION_STRING"),
  serviceBusConnectionString: required("SERVICEBUS_CONNECTION_STRING"),
  queueName: process.env.QUEUE_NAME ?? "image-jobs",
};
