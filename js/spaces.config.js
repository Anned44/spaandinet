export const SPACES = {
  hub: {
    key: 'hub',
    label: 'Hub',
    icon: '✦',
    accent: '#5A7AAA',
    tone: 'operativo',
    heading: 'Centro operativo diario.',
    description: 'Hub es el espacio central para organizar, revisar y accionar tu día.'
  },

  studio: {
    key: 'studio',
    label: 'Studio',
    icon: '◧',
    accent: '#B86A4F',
    tone: 'constructor',
    heading: 'Espacio de proyectos y backlog.',
    description: 'Studio es el espacio donde viven tus proyectos, su estructura y su progreso.'
  },

  muse: {
    key: 'muse',
    label: 'Muse',
    icon: '✺',
    accent: '#9B7AB8',
    tone: 'exploratorio',
    heading: 'Espacio creativo y de exploración.',
    description: 'Muse es el espacio para referencias, ideas, moodboards, experimentación e inspiración.'
  },

  self: {
    key: 'self',
    label: 'Self',
    icon: '❋',
    accent: '#D98FA3',
    tone: 'íntimo',
    heading: 'Espacio personal y de cuidado.',
    description: 'Self es el espacio para bienestar, reflexión, hábitos y acompañamiento personal.'
  }
};

export function getSpace(key) {
  return SPACES[key] || SPACES.hub;
}