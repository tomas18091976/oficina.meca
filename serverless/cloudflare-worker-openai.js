export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response('', { headers: cors() });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors() });
    try {
      const { query } = await request.json();
      const payload = { model: 'gpt-4o-mini', temperature: 0.3,
        messages: [
          { role:'system', content:'És um assistente de manutenção automóvel. Prioriza segurança e torques do fabricante.'},
          { role:'user', content: query || ''}
        ]};
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${env.OPENAI_API_KEY}` },
        body: JSON.stringify(payload)
      });
      const j = await r.json();
      const answer = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || 'Sem resposta.';
      return new Response(JSON.stringify({ answer }), { headers: { ...cors(), 'Content-Type':'application/json' } });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors(), 'Content-Type':'application/json' } });
    }
  }
}
function cors(){ return { 'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Methods':'POST, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type, Authorization' } }
