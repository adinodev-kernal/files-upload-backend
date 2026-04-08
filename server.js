require("dotenv").config(); // Imports and executes the dotenv package to load sensitive data into 'process.env'.
const express = require("express");  //imports express
const cors = require("cors"); //import cors

const {
  generateBlobSASQueryParameters,
  StorageSharedKeyCredential,
  BlobSASPermissions
} = require("@azure/storage-blob"); // Destructures the Azure SDK to pull only the specific functions needed for SAS generation.

const app = express();
app.use(cors()); //tells backend to accept requests from outside websites
const accountKey = process.env.AZURE_STORAGE_KEY;
const accountName = process.env.AZURE_STORAGE_ACCOUNT;
const containerName = process.env.CONTAINER_NAME;
// Creates a credential object that uses the Account Name and Key to sign future requests.
const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);

app.get("/get-sas", (req, res) => { // Defines a GET route. When the frontend hits this URL, the following logic runs:

  const expiresOn = new Date(new Date().valueOf() + 60 * 60 * 1000); // 1 hour

// This takes the container name, set permissions, and the expiry date 
// then "signs" them using the 'sharedKeyCredential' and converts it to a URL-friendly string.
  const sas = generateBlobSASQueryParameters({
    containerName,
    permissions: BlobSASPermissions.parse("rcw"),
    expiresOn
  }, sharedKeyCredential).toString();

// Uses template literals to stitch the Azure URL together: 
// [Protocol] + [AccountName] + [Domain] + [Container] + [? + Security Token]
  const url = `https://${accountName}.blob.core.windows.net/${containerName}?${sas}`;

  res.json({ sasUrl: url }); // Sends the final constructed URL back to the frontend as a JSON object.
});
// Instructs the Express app to stay "awake" and listen for incoming requests on Port 3000.
app.listen(3000, () => console.log("Server running")); 