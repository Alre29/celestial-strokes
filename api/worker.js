const TEXTOS = { nombre: 100, whatsapp: 30, correo: 150, pais: 60 };

// Returns the clean row, or null when any field is missing or invalid.
export function validar(d) {
  if (!d || typeof d !== 'object') return null;
  const f = {};
  for (const [campo, max] of Object.entries(TEXTOS)) {
    if (typeof d[campo] !== 'string') return null;
    f[campo] = d[campo].trim();
    if (!f[campo] || f[campo].length > max) return null;
  }
  const digitos = f.whatsapp.replace(/\D/g, '').length;
  if (digitos < 8 || digitos > 15 || !/^[+\d\s().-]+$/.test(f.whatsapp)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo)) return null;
  if (!['online', 'hibrida'].includes(d.modalidad)) return null;
  if (!['desde cero', 'con experiencia'].includes(d.experiencia)) return null;
  f.modalidad = d.modalidad;
  f.experiencia = d.experiencia;
  f.tecnicas = '';
  if (d.experiencia === 'con experiencia') {
    if (typeof d.tecnicas !== 'string' || !d.tecnicas.trim() || d.tecnicas.length > 300) return null;
    f.tecnicas = d.tecnicas.trim();
  }
  return f;
}

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ORIGEN,
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    };
    const responder = (status, error) => Response.json(error ? { error } : { ok: true }, { status, headers: cors });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return responder(405, 'metodo');
    if (req.headers.get('Origin') !== env.ORIGEN) return responder(403, 'origen');
    const { success } = await env.LIMITE.limit({ key: req.headers.get('CF-Connecting-IP') ?? 'local' });
    if (!success) return responder(429, 'limite');

    const cuerpo = await req.text();
    if (cuerpo.length > 4000) return responder(413, 'tamano');
    let datos;
    try { datos = JSON.parse(cuerpo); } catch { return responder(400, 'datos'); }
    if (datos?.sitio) return responder(200); // honeypot: bots get a fake success
    const f = validar(datos);
    if (!f) return responder(400, 'datos');

    try {
      await env.DB.prepare('INSERT INTO solicitudes (nombre, whatsapp, correo, pais, modalidad, experiencia, tecnicas) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(f.nombre, f.whatsapp, f.correo, f.pais, f.modalidad, f.experiencia, f.tecnicas).run();
    } catch (e) {
      console.error('insert failed', e.message);
      return responder(500, 'guardar');
    }
    return responder(201);
  },
};
