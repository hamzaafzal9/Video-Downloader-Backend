const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// TikTok + Facebook video downloader endpoint
app.get("/download", async (req, res) => {
  const videoUrl = req.query.url;

  if (!videoUrl) {
    return res.json({ error: "No URL provided." });
  }

  try {
    // TikTok video
    if (videoUrl.includes("tiktok.com")) {
      const apiUrl = `https://api.tikmate.app/api/lookup?url=${encodeURIComponent(videoUrl)}`;
      const response = await axios.get(apiUrl);
      if (response.data && response.data.video_url) {
        return res.json({ video_url: response.data.video_url });
      } else {
        return res.json({ error: "Could not fetch TikTok video link." });
      }
    }

    // Facebook video
    else if (videoUrl.includes("facebook.com") || videoUrl.includes("fb.watch")) {
      const apiUrl = `https://api.savevideo.me/api?url=${encodeURIComponent(videoUrl)}`;
      const response = await axios.get(apiUrl);
      if (response.data && response.data.result && response.data.result[0] && response.data.result[0].url) {
        return res.json({ video_url: response.data.result[0].url });
      } else {
        return res.json({ error: "Could not fetch Facebook video link." });
      }
    }

    // Invalid link
    else {
      return res.json({ error: "Invalid URL. Please use TikTok or Facebook link." });
    }
  } catch (err) {
    console.error(err.message);
    return res.json({ error: "Error fetching video. Try again later." });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
