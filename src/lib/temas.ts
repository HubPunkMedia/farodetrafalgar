export type OrnamentoId = 'ninguno' | 'olas' | 'flores' | 'banderines' | 'farolillos' | 'copos';

export interface Tema {
  nombre: string;
  papel: string;
  tinta: string;
  acento: string;
  tenue: string;
  ornamento: OrnamentoId;
}

// El acento se elige con contraste >= 4.5:1 sobre el papel: nunca es la única señal de nada,
// cada tema festivo añade además adorno y motivo en texto.
export const TEMAS = {
  estandar: {
    nombre: 'Estándar',
    papel: '#f5f0e6',
    tinta: '#16263f',
    acento: '#a63a22',
    tenue: '#cfc5b3',
    ornamento: 'olas',
  },
  primavera: {
    nombre: 'Primavera',
    papel: '#f8f4e6',
    tinta: '#17382f',
    acento: '#8f4a10',
    tenue: '#c9cbb0',
    ornamento: 'flores',
  },
  feria: {
    nombre: 'Feria',
    papel: '#fbf3df',
    tinta: '#2c1a24',
    acento: '#8c4b0a',
    tenue: '#d8c9a8',
    ornamento: 'farolillos',
  },
  carnaval: {
    nombre: 'Carnaval',
    papel: '#f7f1ec',
    tinta: '#231a3f',
    acento: '#8f1f5c',
    tenue: '#d3c8c9',
    ornamento: 'banderines',
  },
  navidad: {
    nombre: 'Navidad',
    papel: '#f6f2ea',
    tinta: '#143029',
    acento: '#8f2418',
    tenue: '#cbc7bb',
    ornamento: 'copos',
  },
} satisfies Record<string, Tema>;

export type TemaId = keyof typeof TEMAS;
