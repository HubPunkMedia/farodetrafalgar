// Inicio de la totalidad en el faro de Trafalgar (Cabo Trafalgar, Barbate).
export const ECLIPSE_TARGET = '2027-08-02T08:44:44Z';
export const ECLIPSE_DIA = 'lunes 2 de agosto de 2027';

export interface Circunstancias {
  lugar: string;
  parcial: string;
  totalidad: string;
  duracion: string;
}

// Hora peninsular (CEST), redondeada al minuto. Duración de la totalidad con segundos.
export const CIRCUNSTANCIAS: Circunstancias[] = [
  { lugar: 'Zahara de los Atunes', parcial: '09:40 – 12:00', totalidad: '10:44 – 10:49', duracion: '4 min 26 s' },
  { lugar: 'Barbate', parcial: '09:40 – 12:00', totalidad: '10:44 – 10:49', duracion: '4 min 18 s' },
  { lugar: 'Cabo Trafalgar (faro)', parcial: '09:40 – 11:59', totalidad: '10:44 – 10:49', duracion: '4 min 18 s' },
  { lugar: 'Vejer de la Frontera', parcial: '09:40 – 11:59', totalidad: '10:44 – 10:49', duracion: '4 min 8 s' },
  { lugar: 'Conil de la Frontera', parcial: '09:40 – 11:59', totalidad: '10:44 – 10:48', duracion: '4 min 2 s' },
  { lugar: 'Benalup-Casas Viejas', parcial: '09:40 – 12:00', totalidad: '10:45 – 10:49', duracion: '3 min 51 s' },
  { lugar: 'Medina Sidonia', parcial: '09:40 – 12:00', totalidad: '10:45 – 10:48', duracion: '3 min 22 s' },
  { lugar: 'Cádiz capital (referencia)', parcial: '09:40 – 11:59', totalidad: '10:45 – 10:48', duracion: '2 min 52 s' },
];

export const HUBPUNK = {
  especial: 'https://hubpunk.com/es/eclipse/',
  articulos: [
    {
      titulo: 'Cómo fotografiar el eclipse total del 2 de agosto de 2027 sin dañar la cámara ni la vista',
      url: 'https://hubpunk.com/es/eclipse/como-fotografiar-eclipse-total-2027/',
    },
    {
      titulo: 'La corona solar: el tesoro que solo se ve cuando el Sol desaparece',
      url: 'https://hubpunk.com/es/eclipse/corona-solar-durante-totalidad/',
    },
    {
      titulo: 'La franja de totalidad en el sur de España: dónde cae la sombra del 2 de agosto de 2027',
      url: 'https://hubpunk.com/es/eclipse/franja-totalidad-sur-espana/',
    },
    {
      titulo: 'Gafas de eclipse: cómo ver el 2 de agosto de 2027 sin jugarte la vista',
      url: 'https://hubpunk.com/es/eclipse/gafas-eclipse-verlo-sin-riesgo/',
    },
  ],
};

export const FUENTES = [
  {
    titulo: 'timeanddate.com — Eclipse total del 2 de agosto de 2027 en Cádiz',
    url: 'https://www.timeanddate.com/eclipse/in/spain/cadiz?iso=20270802',
  },
  {
    titulo: 'NASA GSFC — Path of the Total Solar Eclipse of 2027 Aug 02',
    url: 'https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2027Aug02Tpath.html',
  },
  {
    titulo: 'ESA — Total solar eclipse 2 August 2027: map of totality in Spain',
    url: 'https://www.esa.int/media/total-solar-eclipse-2-august-2027-map-of-totality-in-spain',
  },
];
