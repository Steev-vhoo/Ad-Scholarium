import * as migration_20270101_144643_initial from './20270101_144643_initial';

export const migrations = [
  {
    up: migration_20270101_144643_initial.up,
    down: migration_20270101_144643_initial.down,
    name: '20270101_144643_initial'
  },
];
