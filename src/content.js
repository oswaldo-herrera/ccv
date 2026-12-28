// Todo el texto del sitio vive aquí para editarlo sin tocar componentes.

export const WHATSAPP_NUM = '524779198052'
// Enlace directo (funciona en local y en producción). El atajo /whatsapp de vercel.json
// se mantiene para compartir en redes y anuncios.
export const WHATSAPP = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(
  'Hola, me gustaría agendar una asesoría gratuita en línea con Centro de Conocimiento Virtual.'
)}`
export const waCurso = (curso) =>
  `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(
    `Hola, quiero más información sobre el curso ${curso} de CCV Academia.`
  )}`

export const nav = [
  { id: 'metodo', label: 'Método' },
  { id: 'areas', label: 'Áreas' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'casos', label: 'Casos' },
  { id: 'academia', label: 'Academia' },
  { id: 'contacto', label: 'Contacto' },
]

export const hero = {
  kicker: 'Ingeniería de procesos · Inteligencia artificial · Crecimiento digital',
  title: ['Tu negocio, con procesos', 'que se miden, se controlan', 'y crecen.'],
  text: 'Estructuramos cada área de tu empresa con parámetros claros, la potenciamos con IA y la conectamos a un sistema digital que vende.',
  cta: 'Asesoría gratis',
  cta2: 'Cómo funciona',
}

export const problema = {
  kicker: 'El problema',
  title: 'Tu negocio funciona… pero a mano.',
  text: 'Información en libretas, chats y hojas sueltas. Decisiones por intuición. Cada área trabaja distinto y nadie ve el panorama completo. Así se puede operar, pero no se puede escalar.',
  dolores: [
    'No sabes con exactitud cuánto vende, gasta o pierde cada área',
    'Los procesos dependen de personas, no de un sistema',
    'Marketing sin medición: se invierte, pero no se sabe qué funciona',
    'Crecer significa más caos, no más orden',
  ],
}

export const metodo = {
  kicker: 'El método CCV',
  title: 'Del caos al control en 4 fases',
  fases: [
    { n: '01', t: 'Diagnosticar', d: 'Radiografía completa: cómo opera hoy cada área, dónde se pierde tiempo, dinero e información.' },
    { n: '02', t: 'Estructurar', d: 'Definimos procesos, responsables y parámetros finos (KPIs) para cada área del negocio.' },
    { n: '03', t: 'Automatizar', d: 'Tecnología e IA para controlar esos procesos: tableros, alertas, asistentes y flujos automáticos.' },
    { n: '04', t: 'Escalar', d: 'Estructura digital de marketing y ventas para ampliar tu alcance hasta la venta final.' },
  ],
}

export const areas = {
  kicker: 'Cada área, bajo control',
  title: 'Toca un área de tu negocio',
  items: [
    { id: 'ventas', t: 'Ventas', color: '#22d3ee', d: 'Embudo, seguimiento de prospectos, cotizaciones y metas por vendedor en tiempo real.' },
    { id: 'finanzas', t: 'Finanzas', color: '#a78bfa', d: 'Flujo de caja, costos por área, facturación y alertas cuando algo se sale del parámetro.' },
    { id: 'operacion', t: 'Operación', color: '#f59e0b', d: 'Inventario, pedidos y producción con procesos documentados y medibles.' },
    { id: 'personal', t: 'Personal', color: '#34d399', d: 'Roles, responsabilidades, tareas y desempeño claro para cada integrante del equipo.' },
    { id: 'atencion', t: 'Atención', color: '#f472b6', d: 'WhatsApp, redes y correo en un solo lugar, con asistentes de IA que responden 24/7.' },
    { id: 'marketing', t: 'Marketing', color: '#60a5fa', d: 'Campañas medibles en Meta y Google, contenido y presencia digital conectada a ventas.' },
  ],
}

export const servicios = {
  kicker: 'Servicios',
  title: 'Cuatro pilares para un negocio que escala',
  items: [
    { tag: 'Estructura', t: 'Diagnóstico y mapeo de procesos', d: 'Radiografía del negocio, flujos por área, indicadores y responsables. Sabrás exactamente cómo opera tu empresa.' },
    { tag: 'Control', t: 'Operación por áreas con IA', d: 'Tableros de control, automatizaciones y asistentes de inteligencia artificial para ventas, finanzas, inventario, personal y atención.' },
    { tag: 'Alcance', t: 'Marketing y embudo digital', d: 'Sitio web, redes, Meta Ads y WhatsApp integrados en un embudo de venta que se mide de principio a fin.' },
    { tag: 'Escala', t: 'CRM y plataformas a medida', d: 'Tu sistema central de clientes, pedidos y procesos, construido para tu operación y no al revés.' },
  ],
}

export const casos = {
  kicker: 'Casos',
  title: 'Proyectos que ya operan',
  items: [
    { t: 'Xpediente Callejero', tipo: 'Plataforma ciudadana · Estado de México', d: 'Denuncias con foto y WhatsApp, mapa de calor, ranking y un panel de monitoreo con módulos de noticias, pautas, comentarios de redes y usuarios con permisos.' },
    { t: 'Campañas electorales', tipo: 'Nacionales e internacionales · México y Ecuador', d: 'Estructura digital de campaña: presencia en redes, monitoreo, contenido y coordinación de equipos en territorio.' },
    { t: 'Prepa ECCA', tipo: 'Educación · León, Gto.', d: 'Presencia digital para una preparatoria de alto rendimiento: sitio web orientado a captar aspirantes.' },
    { t: 'Armada', tipo: 'Plataforma comercial', d: 'Sistema de pedidos, catálogo de productos, facturación y gestión de usuarios en un solo panel.' },
  ],
}

export const paraQuien = {
  kicker: 'Para quién',
  title: 'Para la empresa que quiere dejar de improvisar',
  items: [
    { t: 'Pequeñas empresas y emprendedores', d: 'Ordena tu negocio desde el inicio y crece sin perder el control.' },
    { t: 'Medianas y grandes empresas', d: 'Procesos finos por área, tableros para dirección e IA donde más impacta.' },
    { t: 'Instituciones y campañas', d: 'Estructura digital, monitoreo y coordinación de equipos a gran escala.' },
  ],
}

export const academia = {
  kicker: 'CCV Academia',
  title: 'Capacitación certificada para tu equipo',
  text: 'La tecnología solo funciona si tu gente la domina. Ofrecemos programas ejecutivos para directivos y gerentes, cursos prácticos para emprendedores y programas especiales para jóvenes y niños.',
  aval: 'Todos nuestros cursos están avalados por la Red CONOCER de la Secretaría de Educación Pública (SEP).',
  publicos: { directivos: 'Directivos y gerentes', emprendedores: 'Emprendedores', jovenes: 'Jóvenes', ninos: 'Niños' },
  cursos: [
    {
      t: 'Inteligencia artificial aplicada a la dirección',
      publico: 'directivos',
      d: 'Herramientas de IA para la toma de decisiones: análisis de información, reportes ejecutivos, redacción de propuestas y asistentes que automatizan tareas del día a día. Aprende a integrar la IA en tu área con criterios de seguridad y productividad.',
      href: null,
      wa: 'Inteligencia artificial aplicada a la dirección',
    },
    {
      t: 'Gestión y automatización de procesos',
      publico: 'directivos',
      d: 'Mapea, estandariza y mide los procesos de tu organización. Define indicadores (KPIs), tableros de control y flujos dinámicos que se ajustan en tiempo real para que cada área opere con parámetros claros.',
      href: null,
      wa: 'Gestión y automatización de procesos',
    },
    {
      t: 'Diseño comercial y estrategia digital de ventas',
      publico: 'directivos',
      d: 'Diseña la estrategia que convierte: embudos de venta, propuestas comerciales y piezas visuales para campañas digitales. Conecta marketing y ventas con métricas para saber qué genera resultados.',
      href: null,
      wa: 'Diseño comercial y estrategia digital de ventas',
    },
    {
      t: 'Presencia web profesional para negocios',
      publico: 'emprendedores',
      d: 'Diseña y publica el sitio web de tu empresa, portafolio o proyecto con herramientas actuales. Tu equipo aprende a mantenerlo y actualizarlo sin depender de terceros.',
      href: '/creatuwebprofesional/',
      wa: 'Presencia web profesional para negocios',
    },
    {
      t: 'Identidad de marca y diseño digital',
      publico: 'emprendedores',
      d: 'Construye la identidad visual de tu negocio: logotipo, paleta, plantillas y publicaciones para redes sociales con coherencia profesional. No se requiere experiencia en diseño.',
      href: '/tumarcadigital/',
      wa: 'Identidad de marca y diseño digital',
    },
    {
      t: 'Desarrollo web para jóvenes',
      publico: 'jovenes',
      d: 'Un programa para que los jóvenes creen su propia página web desde cero, la diseñen con estilo y la publiquen en internet. Desarrolla habilidades digitales con proyectos reales.',
      href: '/programacionparajovenes/',
      wa: 'Desarrollo web para jóvenes',
    },
    {
      t: 'Pensamiento lógico y programación para niños',
      publico: 'ninos',
      d: 'Los niños aprenden a programar jugando: desarrollan pensamiento lógico, resolución de problemas y creatividad mientras dan vida a sus propias ideas.',
      href: '/programaresunjuego/',
      wa: 'Pensamiento lógico y programación para niños',
    },
  ],
}

export const contacto = {
  kicker: 'Asesoría gratuita en línea',
  title: '¿Listo para ver tu negocio con claridad?',
  text: 'Cuéntanos cómo opera tu empresa hoy. En una asesoría gratuita en línea revisamos tu operación e identificamos dónde están tus mayores oportunidades.',
  endpoint: 'https://script.google.com/macros/s/AKfycby45CIywmGo-hgRHM2MU1JpgS0VRpm_9gecK7tIFGgqEJwMaK-HjCv8WzSokVsHwdWbuQ/exec',
}

export const redes = [
  { t: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61578884747731' },
  { t: 'Instagram', href: 'https://www.instagram.com/ccvedu' },
  { t: 'YouTube', href: 'https://www.youtube.com/@CentrodeConocimientoVirtual' },
]
