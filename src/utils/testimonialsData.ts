import amazonIcon from "../images/logos/amazon.avif";
import cefccIcon from "../images/logos/ce-fcc.avif";
import oshwaIcon from "../images/logos/oshwa.avif";
import rohsIcon from "../images/logos/rohs.avif";
type SliderItem = {
  type: "certification" | "testimonial";
  title: string;
  description: string;
  author?: string;
  role?: string;
  avatar?: string;
  icon?: ImageMetadata;
  badgeText?: string
};

export const usSliderData: SliderItem[] = [
  {
    type: "certification",
    title: "Amazon FBA Ready",
    description:
      "Prepared for Amazon FBA distribution. Public Amazon listing link will be added after launch.",
    icon: amazonIcon,
    badgeText: "Distribution Status",
  },
  {
    type: "certification",
    title: "CE & FCC Requirements",
    description:
      "Designed to meet CE and FCC compliance requirements. Updated supplier PDF documentation has been requested.",
    icon: cefccIcon,
    badgeText: "Documentation Requested",
  },
  {
    type: "certification",
    title: "WEEE Requirements",
    description:
      "Designed with WEEE electrical and electronic equipment responsibilities in mind before market launch.",
    icon: oshwaIcon,
    badgeText: "Compliance Planning",
  },
  {
    type: "certification",
    title: "RoHS Requirements",
    description:
      "Designed to meet RoHS restrictions on hazardous substances. Supplier documents are being requested for validation.",
    icon: rohsIcon,
    badgeText: "Documentation Requested",
  },
];

export const esSliderData: SliderItem[] = [
  {
    type: "certification",
    title: "Amazon FBA Ready",
    description:
      "Preparado para distribución por Amazon FBA. El enlace público al listing se agregará después del lanzamiento.",
    icon: amazonIcon,
    badgeText: "Estado de Distribución",
  },
  {
    type: "certification",
    title: "Requisitos CE & FCC",
    description:
      "Diseñado para cumplir requisitos CE y FCC. Se han solicitado al proveedor los PDFs actualizados.",
    icon: cefccIcon,
    badgeText: "Documentación Solicitada",
  },
  {
    type: "certification",
    title: "Requisitos WEEE",
    description:
      "Diseñado considerando responsabilidades WEEE para equipos eléctricos y electrónicos antes del lanzamiento.",
    icon: oshwaIcon,
    badgeText: "Plan de Cumplimiento",
  },
  {
    type: "certification",
    title: "Requisitos RoHS",
    description:
      "Diseñado para cumplir restricciones RoHS sobre sustancias peligrosas. La documentación del proveedor está solicitada.",
    icon: rohsIcon,
    badgeText: "Documentación Solicitada",
  },
];

export const frSliderData: SliderItem[] = [
  {
    type: "certification",
    title: "Amazon FBA Ready",
    description:
      "Préparé pour une distribution Amazon FBA. Le lien public sera ajouté après le lancement.",
    icon: amazonIcon,
    badgeText: "Statut de Distribution",
  },
  {
    type: "certification",
    title: "Exigences CE & FCC",
    description:
      "Conçu pour répondre aux exigences CE et FCC. Les PDFs fournisseur actualisés ont été demandés.",
    icon: cefccIcon,
    badgeText: "Documentation Demandée",
  },
  {
    type: "certification",
    title: "Exigences WEEE",
    description:
      "Conçu en tenant compte des responsabilités WEEE pour équipements électriques et électroniques avant lancement.",
    icon: oshwaIcon,
    badgeText: "Plan de Conformité",
  },
  {
    type: "certification",
    title: "Exigences RoHS",
    description:
      "Conçu pour répondre aux restrictions RoHS sur les substances dangereuses. La documentation fournisseur a été demandée.",
    icon: rohsIcon,
    badgeText: "Documentation Demandée",
  },
];

export default {
  usSliderData,
  esSliderData,
  frSliderData,
};
