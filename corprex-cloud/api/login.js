export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { username, password } = req.body;
  
  // Get users from environment variable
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