import { Sequelize } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH || '/usr/src/app/data/transcendence.db';

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: process.env.NODE_ENV === 'development' ? console.log: false,
});

import('./models/player.js').then(({ Player }) => {
    // Player ya está definido en la importación
    console.log('Player model loaded');
}).catch(console.error);

import('./models/unverified_player.js').then(( { Unverified } ) => {
  console.log("unnverified aaaaaaaaaaaaa");
}).catch(console.error);


export { sequelize };

export const initializeAllModels = async () => {
  try {
    console.log('Initializing all models...');
    
    // Importar todos los modelos
    const { Player } = await import('./models/player.js');
    const { Unverified } = await import('./models/unverified_player.js');

    console.log('All models imported:', {
      Player: !!Player,
      Unverified: !!Unverified
    });
    
    // Sincronizar todos los modelos
    await sequelize.sync({ force: false });
    console.log('✅ All models synchronized correctly');
    
    return true;
  } catch (error) {
    console.error('❌ Error initializing models:', error);
    throw error;
  }
};