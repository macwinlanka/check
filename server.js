const express = require("express");
const fetch = require("node-fetch");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

const GITHUB_TOKEN = process.env.GITHUB_TOKEN; // your GitHub personal access token
const REPO = "macwinlanka/check"; // GitHub repo
const BRANCH = "main"; // branch
const FILE_PATH = "data/jobs.json"; // path in repo

// Get jobs
app.get("/jobs", async (req, res) => {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      headers: {
        Authorization: `token ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json"
      }
    });
    const data = await r.json();
    const content = Buffer.from(data.content, "base64").toString("utf-8");
    res.json(JSON.parse(content));
  } catch (err) { res.status(500).json({ error: err.message }) }
});

// Update jobs
app.post("/jobs", async (req, res) => {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      headers: {
        Authorization: `token ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json"
      }
    });
    const currentData = await r.json();
    const sha = currentData.sha;

    const body = {
      message: "Update jobs",
      content: Buffer.from(JSON.stringify(req.body, null, 2)).toString("base64"),
      branch: BRANCH,
      sha: sha
    };

    const u = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      method: "PUT",
      headers: {
        Authorization: `token ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json"
      },
      body: JSON.stringify(body)
    });

    res.json(await u.json());
  } catch (err) { res.status(500).json({ error: err.message }) }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
