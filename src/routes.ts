import type { L } from './i18n';
import { ui } from './i18n/ui';

export type RouteKey = 'architecture' | 'topologies' | 'workbench' | 'data' | 'governance';
export type PageDef = { key: RouteKey; path: string; index: string; short: L; name: L; desc: L; next: RouteKey; related: RouteKey };

export const pages: PageDef[] = [
  { key: 'architecture', path: '/architecture', index: '01', short: ui.navShort.architecture, name: ui.nav.architecture, desc: ui.navDesc.architecture, next: 'topologies', related: 'governance' },
  { key: 'topologies', path: '/topologies', index: '02', short: ui.navShort.topologies, name: ui.nav.topologies, desc: ui.navDesc.topologies, next: 'workbench', related: 'architecture' },
  { key: 'workbench', path: '/workbench', index: '03', short: ui.navShort.workbench, name: ui.nav.workbench, desc: ui.navDesc.workbench, next: 'data', related: 'architecture' },
  { key: 'data', path: '/data-etl', index: '04', short: ui.navShort.data, name: ui.nav.data, desc: ui.navDesc.data, next: 'governance', related: 'topologies' },
  { key: 'governance', path: '/governance', index: '05', short: ui.navShort.governance, name: ui.nav.governance, desc: ui.navDesc.governance, next: 'architecture', related: 'workbench' },
];

export const pageByKey = (k: RouteKey) => pages.find((p) => p.key === k)!;
