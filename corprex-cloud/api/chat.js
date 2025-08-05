// api/login.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { username, password } = req.body;
  
  // Get users from environment variable (set in Vercel dashboard)
  const validUsers = JSON.parse(process.env.VALID_USERS || '{}');
  
  if (validUsers[username] && validUsers[username] === password) {
    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    
    res.status(200).json({
      success: true,
      token,
      username
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
}

// api/chat.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, model, token } = req.body;
  
  // Simple token verification
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    let response;
    
    if (model.startsWith('gpt') && process.env.OPENAI_API_KEY) {
      // OpenAI API call
      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: model === 'gpt-4' ? 'gpt-4' : 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: message }],
          max_tokens: 1000
        })
      });
      
      const data = await openaiResponse.json();
      response = data.choices[0].message.content;
      
    } else if (model.startsWith('claude') && process.env.ANTHROPIC_API_KEY) {
      // Anthropic API call
      const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: model === 'claude-3-opus' ? 'claude-3-opus-20240229' : 'claude-3-sonnet-20240229',
          max_tokens: 1000,
          messages: [{ role: 'user', content: message }]
        })
      });
      
      const data = await anthropicResponse.json();
      response = data.content[0].text;
      
    } else {
      // Demo response if no API key
      response = `Demo response from ${model}: "${message}". Add API keys in Vercel environment variables to enable real AI responses.`;
    }
    
    res.status(200).json({
      success: true,
      response
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing chat request'
    });
  }
}

// api/admin/users.js
export default async function handler(req, res) {
  // Check admin token
  const adminToken = req.headers.authorization;
  if (adminToken !== `Bearer ${process.env.ADMIN_TOKEN}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    // Get users list
    const users = JSON.parse(process.env.VALID_USERS || '{}');
    res.status(200).json({ users: Object.keys(users) });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}