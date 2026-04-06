require("dotenv").config();
const express = require("express");
const cors = require("cors");

const {
  generateBlobSASQueryParameters,
  StorageSharedKeyCredential,
  BlobSASPermissions
} = require("@azure/storage-blob");

const app = express();
app.use(cors());
const accountKey = process.env.AZURE_STORAGE_KEY;
const accountName = process.env.AZURE_STORAGE_ACCOUNT;
const containerName = process.env.CONTAINER_NAME;
const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);

app.get("/get-sas", (req, res) => {

  const expiresOn = new Date(new Date().valueOf() + 60 * 60 * 1000); // 1 hour

  const sas = generateBlobSASQueryParameters({
    containerName,
    permissions: BlobSASPermissions.parse("rcw"),
    expiresOn
  }, sharedKeyCredential).toString();

  const url = `https://${accountName}.blob.core.windows.net/${containerName}?${sas}`;

  res.json({ sasUrl: url });
});

app.listen(3000, () => console.log("Server running"));