import {
  deployFunction,
  deploySite,
  getAwsClient,
  getOrCreateBucket,
} from "@remotion/lambda";
import dotenv from "dotenv";
import path from "path";
import { DISK, RAM, TIMEOUT } from "./src/config";
import { getAccountCount } from "./src/helpers/get-account-count";
import { renderRegions } from "./src/helpers/render-regions";
import { setEnvForKey } from "./src/helpers/set-env-for-key";
import { SITE_NAME } from "./src/helpers/year";

dotenv.config();

const count = getAccountCount();
console.log(`Found ${count} accounts. Deploying...`);

for (let i = 1; i <= count; i++) {
  for (const region of renderRegions) {
    setEnvForKey(i);
    console.log(`Deploying to ${region} in account ${i}`);
    const { functionName, alreadyExisted } = await deployFunction({
      createCloudWatchLogGroup: true,
      diskSizeInMb: DISK,
      memorySizeInMb: RAM,
      timeoutInSeconds: TIMEOUT,
      region,
      enableV5Runtime: true,
    });
    console.log(
      `  ${
        alreadyExisted ? "Ensured" : "Deployed"
      } function "${functionName}" to ${region} in account ${i}`,
    );
    const { bucketName } = await getOrCreateBucket({
      region,
      enableFolderExpiry: true,
    });
    const { serveUrl } = await deploySite({
      siteName: SITE_NAME,
      bucketName,
      entryPoint: path.join(process.cwd(), "remotion/index.ts"),
      region,
    });

    const { sdk } = getAwsClient({ region, service: "s3" });

    await getAwsClient({ region, service: "s3" }).client.send(
      new sdk.PutBucketCorsCommand({
        Bucket: bucketName,
        CORSConfiguration: {
          CORSRules: [
            {
              AllowedHeaders: ["*"],
              AllowedMethods: ["GET", "HEAD"],
              AllowedOrigins: ["*"],
              MaxAgeSeconds: 3000,
            },
          ],
        },
      }),
    );
    console.log(
      `  Deployed site to ${region} in account ${i} under ${serveUrl}`,
    );
  }
}
