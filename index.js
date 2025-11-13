const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.send('Backend is running!');
});

// /download endpoint
app.post('/download', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.json({ success: false, error: "No URL provided" });

    // TikTok
    if (url.includes('tiktok.com')) {
      try {
        const apiRes = await axios.get(`https://api.tikmate.app/api/lookup?url=${encodeURIComponent(url)}`);
        if (apiRes.data && apiRes.data.video_url) {
          return res.json({
            success: true,
            video_url: apiRes.data.video_url,
            title: apiRes.data.title || 'TikTok Video'
          });
        } else {
          return res.json({ success: false, error: "Could not fetch TikTok video link" });
        }
      } catch {
        return res.json({ success: false, error: "TikTok fetch failed" });
      }
    }

    // Facebook
    else if (url.includes('facebook.com') || url.includes('fb.watch')) {
      try {
        const apiRes = await axios.get(`https://api.savevideo.me/api?url=${encodeURIComponent(url)}`);
        if (apiRes.data && apiRes.data.result && apiRes.data.result[0] && apiRes.data.result[0].url) {
          return res.json({
            success: true,
            video_url: apiRes.data.result[0].url,
            title: 'Facebook Video'
          });
        } else {
          return res.json({ success: false, error: "Could not fetch Facebook video link" });
        }
      } catch {
        return res.json({ success: false, error: "Facebook fetch failed" });
      }
    }

    else {
      return res.json({ success: false, error: "Unsupported platform. Only TikTok and Facebook supported." });
    }
  } catch (err) {
    console.error(err);
    res.json({ success: false, error: "Server error" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
