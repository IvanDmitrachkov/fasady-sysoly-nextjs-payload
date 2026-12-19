import * as migration_20261219_062919_initial from './20261219_062919_initial';

export const migrations = [
  {
    up: migration_20261219_062919_initial.up,
    down: migration_20261219_062919_initial.down,
    name: '20261219_062919_initial'
  },
];
