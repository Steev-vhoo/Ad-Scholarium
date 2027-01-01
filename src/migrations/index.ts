import * as migration_20270101_144643_initial from './20270101_144643_initial';
import * as migration_20270101_172228_storage_fields from './20270101_172228_storage_fields';

export const migrations = [
  {
    up: migration_20270101_144643_initial.up,
    down: migration_20270101_144643_initial.down,
    name: '20270101_144643_initial',
  },
  {
    up: migration_20270101_172228_storage_fields.up,
    down: migration_20270101_172228_storage_fields.down,
    name: '20270101_172228_storage_fields'
  },
];
