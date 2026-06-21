export default async function handler(req, res) {
  // Разрешаем CORS для вашего блога
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const target = req.query.target;
  
  if (!target) {
    return res.status(400).json({ error: 'No target provided' });
  }

  try {
    const ahrefsUrl = `https://api.ahrefs.com/v3/public/domain-rating-free?target=${encodeURIComponent(target)}&output=json`;
    
    const response = await fetch(ahrefsUrl, {
      headers: { 
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    });
    
    const data = await response.text();
    
    // Кэшируем на 1 час, чтобы не спамить Ahrefs
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.setHeader('Content-Type', 'application/json');
    return res.status(response.status).send(data);
    
  } catch (error) {
    return res.status(500).json({ error: 'Proxy error', details: error.message });
  }
}
