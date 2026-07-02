import BasicInit from './cases/BasicInit.vue';
import Locales from './cases/Locales.vue';
import CustomTab from './cases/CustomTab.vue';

export const links = [
  {
    group: '',
    items: [
      ['/base/:skin', 'Basic Export Popup', BasicInit, { file: 'BasicInit' }],
    ],
  },
  {
    group: 'Configuration',
    items: [
      ['/locales/:skin', 'Locales', Locales, { file: 'Locales' }],
      [
        '/custom-tab/:skin',
        'Custom tab',
        CustomTab,
        { file: 'CustomTab' },
      ],
    ],
  },
];
