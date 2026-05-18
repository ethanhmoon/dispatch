// Dispatch — personalized tech news feed
// Express server that proxies NewsData.io and reads/writes Supabase
const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Supabase client — credentials from .env
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// NewsData.io API key from .env
const newsApiKey = process.env.NEWSDATA_API_KEY;

// Home page — serves the Dispatch news feed
app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: __dirname });
});

// GET /api/news — proxy NewsData.io so the API key stays on the server.
// Optional ?category=ai|technology|business|science|... is forwarded to NewsData.
app.get('/api/news', async (req, res) => {
  const category = req.query.category || 'technology';

  const url = `https://newsdata.io/api/1/news?apikey=${newsApiKey}&language=en&category=${encodeURIComponent(category)}`;

  try {
    const response = await fetch(url);
    const json = await response.json();

    if (json.status !== 'success') {
      console.log('NewsData error:', json);
      res.statusCode = 500;
      return res.json({ error: 'Failed to fetch news', details: json });
    }

    // NewsData returns articles under "results" — return that as the JSON array
    res.json(json.results || []);
  } catch (err) {
    console.log('Fetch error:', err);
    res.statusCode = 500;
    res.json({ error: err.message });
  }
});

// GET /api/saved — list everything in saved_articles, newest first
app.get('/api/saved', async (req, res) => {
  const { data, error } = await supabase
    .from('saved_articles')
    .select()
    .order('created_at', { ascending: false });

  if (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    return res.send(error);
  }
  res.json(data);
});

// POST /api/saved — save an article to Supabase
app.post('/api/saved', async (req, res) => {
  const { title, url, source, summary, category } = req.body;

  const { data, error } = await supabase
    .from('saved_articles')
    .insert({ title, url, source, summary, category })
    .select();

  if (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    return res.send(error);
  }
  res.json(data);
});

app.listen(port, () => {
  console.log(`Dispatch is available on port: ${port}`);
});
