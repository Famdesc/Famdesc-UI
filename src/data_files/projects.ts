export interface Project {
  slug: string;
  name: string;
  type: string;
  summary: string;
  context: string;
  challenge: string;
  solution: string;
  result: string;
  features: string[];
  cardTechnologies: string[];
  technologies: string[];
  participation: string[];
  productionUrl: string;
  accent: "salmon" | "blue" | "amber";
  eyebrow: string;
}

export const projects: Project[] = [
  {
    "slug": "famdesc-social",
    "name": "Famdesc Social",
    "productionUrl": "https://app-staging.famdesc.com/",
    "accent": "salmon",
    "cardTechnologies": [
      "React",
      "TypeScript",
      "Cloudflare Workers",
      "D1",
      "R2"
    ],
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Cloudflare Pages",
      "Workers",
      "D1",
      "R2",
      "Cloudflare Images",
      "Durable Objects",
      "WebSockets",
      "Cloudflare Access",
      "Email Sending",
      "Vitest",
      "Playwright"
    ],
    "type": "Red social familiar",
    "eyebrow": "Beta cerrada",
    "summary": "Un árbol familiar donde cada generación puede contar su historia con fotos, recuerdos y mensajes.",
    "context": "Una foto familiar cobra sentido cuando alguien recuerda quién aparece y qué ocurrió aquel día. Famdesc permite guardar ese relato junto a las personas del árbol.",
    "challenge": "Distinguir a quien figura en la genealogía de quien tiene acceso al árbol y mantener la conversación cuando falla la conexión.",
    "solution": "Cloudflare Pages sirve la aplicación React. La API en Workers comprueba permisos y guarda relaciones en D1. R2 almacena fotos privadas y Cloudflare Images prepara distintos tamaños. Durable Objects coordina el chat del árbol.",
    "result": "La beta funciona por invitación. Para probarla, usa el correo invitado y el PIN de Cloudflare Access.",
    "features": [
      "Árbol visual y lista con búsqueda",
      "Vinculación de perfiles con confirmación",
      "Recuerdos con fotos y descripciones",
      "Mensajes privados y familiares con cola de envío",
      "Invitaciones por correo y permisos de lectura o edición"
    ],
    "participation": [
      "Diseño de producto y experiencia móvil",
      "Modelo genealógico y control de acceso",
      "Infraestructura, automatización y pruebas de aislamiento"
    ]
  },
  {
    slug: "serenity",
    name: "Serenity by Eneida M. Ortega",
    type: "Plataforma web bilingüe",
    summary:
      "Una presencia digital ejecutiva para servicios notariales e inmobiliarios en South Florida.",
    context:
      "Serenity ofrece servicios notariales y de real estate a una audiencia que se comunica tanto en inglés como en español.",
    challenge:
      "El negocio necesitaba presentar sus servicios con claridad y autoridad, facilitar las consultas y mantener contenido útil en dos idiomas sin depender de una infraestructura compleja.",
    solution:
      "Diseñamos y desarrollamos una plataforma bilingüe, rápida y adaptable, con páginas de servicios, sistema de citas, formularios de contacto y un blog administrado como contenido estructurado.",
    result:
      "Una plataforma profesional en producción que permite explicar los servicios, captar nuevos contactos y publicar contenido en ambos idiomas desde una base técnica fácil de mantener.",
    features: [
      "Experiencia completa en inglés y español",
      "Solicitud de citas y formularios de contacto",
      "Blog bilingüe optimizado para buscadores",
      "Diseño adaptable a móviles y escritorio",
    ],
    cardTechnologies: [
      "Astro",
      "React",
      "Tailwind CSS",
      "EmailJS",
      "Cloudflare",
    ],
    technologies: ["Astro", "TypeScript", "Tailwind CSS", "React", "EmailJS", "Cloudflare"],
    participation: [
      "Definición de requisitos y arquitectura",
      "Adaptación del diseño a la identidad del negocio",
      "Desarrollo frontend y formularios",
      "Despliegue, dominio y soporte técnico",
    ],
    productionUrl: "https://serenity.ortegaempire.com",
    accent: "salmon",
    eyebrow: "Servicios profesionales",
  },
  {
    slug: "viking-pressure-service",
    name: "Viking Pressure Service",
    type: "Sitio web comercial bilingüe",
    summary:
      "Un sitio orientado a solicitudes de cotización para una empresa de limpieza exterior en South Florida.",
    context:
      "Viking Pressure Service atiende hogares y negocios con servicios de lavado a presión y limpieza de exteriores.",
    challenge:
      "La empresa necesitaba mostrar la calidad de sus trabajos, atender clientes en dos idiomas y convertir las visitas en solicitudes de presupuesto verificables.",
    solution:
      "Creamos un sitio bilingüe con una presentación directa de servicios, galería de antes y después, contacto por WhatsApp y un formulario de cotización protegido con Cloudflare Turnstile contra bots y envíos automatizados.",
    result:
      "Una presencia web rápida y enfocada en clientes locales, preparada para mostrar resultados reales y recibir solicitudes desde cualquier dispositivo.",
    features: [
      "Contenido en inglés y español",
      "Galería visual de trabajos realizados",
      "Formulario de cotización protegido con Cloudflare Turnstile",
      "Contacto directo mediante WhatsApp",
    ],
    cardTechnologies: [
      "Astro",
      "Cloudflare Workers",
      "Cloudflare Turnstile",
      "EmailJS",
      "TypeScript",
    ],
    technologies: ["Astro", "TypeScript", "Tailwind CSS", "Cloudflare Workers", "Turnstile", "EmailJS"],
    participation: [
      "Análisis de las necesidades del negocio",
      "Diseño y desarrollo de la experiencia bilingüe",
      "Integración del flujo de cotizaciones",
      "Protección anti-bots y prevención de spam con Turnstile",
      "Configuración de seguridad, despliegue y dominio",
    ],
    productionUrl: "https://vikingpressureservice.com",
    accent: "blue",
    eyebrow: "Servicios locales",
  },
  {
    slug: "famdesc",
    name: "Famdesc",
    type: "Plataforma y ecosistema propio",
    summary:
      "La plataforma corporativa que conecta los productos, contenidos y soluciones digitales de Famdesc.",
    context:
      "Famdesc es una empresa tecnológica centrada en las personas, con productos propios y una visión de largo plazo alrededor de la tecnología familiar.",
    challenge: "Presentar los productos y servicios en tres idiomas y proteger los formularios frente al spam.",
    solution: "Creamos una web estática con Astro, un blog y formularios conectados a Google Apps Script y protegidos con Cloudflare Turnstile.",
    result: "La web institucional permite conocer los proyectos, leer las novedades y solicitar acceso a la beta.",
    features: ["Contenido multilingüe", "Blog y catálogo de productos", "Formularios protegidos", "Lista de espera"],
    cardTechnologies: ["Astro", "TypeScript", "Tailwind CSS"],
    technologies: ["Astro", "TypeScript", "Tailwind CSS", "Cloudflare Turnstile", "Google Apps Script"],
    participation: ["Diseño y desarrollo", "Localización de contenidos", "Automatización de formularios"],
    productionUrl: "https://famdesc.com",
    accent: "amber",
    eyebrow: "Producto propio",
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);
