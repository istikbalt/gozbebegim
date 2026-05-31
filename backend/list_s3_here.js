require("dotenv").config();
const { S3Client, ListObjectsV2Command } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

async function listBuckets() {
  const buckets = ["diwanet-media", "gozbebegim-media"];
  
  for (const bucket of buckets) {
    try {
      console.log(`\nListing files in bucket: ${bucket}...`);
      const command = new ListObjectsV2Command({
        Bucket: bucket,
        MaxKeys: 25
      });
      const response = await s3.send(command);
      if (response.Contents && response.Contents.length > 0) {
        console.log(`Found ${response.Contents.length} files:`);
        response.Contents.forEach(item => {
          console.log(`- ${item.Key} (${item.Size} bytes, LastModified: ${item.LastModified})`);
        });
      } else {
        console.log("No files found in this bucket.");
      }
    } catch (err) {
      console.error(`Error listing ${bucket}:`, err.message);
    }
  }
}

listBuckets();
