// const { Pool } = require('pg');
// const fs = require('fs');
// const path = require('path');
// require('dotenv').config();

// class Database {
//   constructor() {
//     this.pool = new Pool({
//       connectionString: process.env.DATABASE_URL,
//       ssl: {
//         rejectUnauthorized: false
//       },
//       min: 5,                    
//       max: 20,                 
//       idleTimeoutMillis: 0,    
//       connectionTimeoutMillis: 5000  
//     });
//   }

//   async testConnection() {
//     try {
//       const client = await this.pool.connect();
//       const result = await client.query('SELECT NOW()');
//       console.log(' Database connected successfully at:', result.rows[0].now);
//       client.release();
//       return true;
//     } catch (error) {
//       console.error(' Database connection failed:', error.message);
//       console.error('   Connection string:', process.env.DATABASE_URL ? 'Set' : 'Not set');
//       console.error('   Error details:', error);
//       return false;
//     }
//   }

//   async initializeSchema() {
//     const client = await this.pool.connect();
//     try {
//       const schemaPath = path.join(__dirname, '..', 'schema', 'schema.sql');
//       const schema = fs.readFileSync(schemaPath, 'utf8');
      
//       console.log(' Initializing database schema...');
      
//       const statements = schema
//         .split(';')
//         .map(s => s.trim())
//         .filter(s => s.length > 0);
      
//       for (const statement of statements) {
//         await client.query(statement);
//       }
      
//       await client.query(`DROP TABLE IF EXISTS cursors`);
//       await client.query(`
//         CREATE TABLE cursors (
//           id TEXT PRIMARY KEY,
//           cursor TEXT NOT NULL,
//           block_num BIGINT,
//           block_id TEXT
//         )
//       `);
      
//       console.log(' Schema initialized successfully');
//       return true;
//     } catch (error) {
//       console.error(' Schema initialization failed:', error.message);
//       throw error;
//     } finally {
//       client.release();
//     }
//   }

//   async checkTables() {
//     const client = await this.pool.connect();
//     try {
//       const result = await client.query(`
//         SELECT table_name 
//         FROM information_schema.tables 
//         WHERE table_schema = 'public' 
//         ORDER BY table_name
//       `);
      
//       console.log(' Existing tables:');
//       result.rows.forEach(row => {
//         console.log(`   - ${row.table_name}`);
//       });
      
//       return result.rows;
//     } catch (error) {
//       console.error(' Failed to check tables:', error.message);
//       throw error;
//     } finally {
//       client.release();
//     }
//   }

//   async getCursor(id = 'main') {
//     const client = await this.pool.connect();
//     try {
//       const result = await client.query(
//         'SELECT cursor, block_num FROM cursors WHERE id = $1',
//         [id]
//       );
      
//       if (result.rows.length > 0) {
//         console.log(` Found cursor at block: ${result.rows[0].block_num}`);
//         return result.rows[0].cursor;
//       }
      
//       console.log(' No cursor found, will start from configured block');
//       return null;
//     } catch (error) {
//       console.error(' Failed to get cursor:', error.message);
//       return null;
//     } finally {
//       client.release();
//     }
//   }

//   async saveCursor(cursor, blockNum, blockId, id = 'main') {
//     const client = await this.pool.connect();
//     try {
//       await client.query(`
//         INSERT INTO cursors (id, cursor, block_num, block_id)
//         VALUES ($1, $2, $3, $4)
//         ON CONFLICT (id) 
//         DO UPDATE SET 
//           cursor = $2,
//           block_num = $3,
//           block_id = $4
//       `, [id, cursor, blockNum, blockId]);
      
//       console.log(` Cursor saved at block: ${blockNum}`);
//     } catch (error) {
//       console.error(' Failed to save cursor:', error.message);
//       throw error;
//     } finally {
//       client.release();
//     }
//   }

//   async close() {
//     await this.pool.end();
//     console.log(' Database connection closed');
//   }
// }

// module.exports = Database;























const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class Database {
  constructor() {
    // this.pool = new Pool({
    //   connectionString: process.env.DATABASE_URL,
    //   ssl: {
    //     rejectUnauthorized: false
    //   },
    //   min: 5,                    
    //   max: 20,                 
    //   idleTimeoutMillis: 0,    
    //   connectionTimeoutMillis: 5000  
    // });
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      min: 5,                    
      max: 20,                 
      idleTimeoutMillis: 0,    
      connectionTimeoutMillis: 5000  
    });

  //   this.prisma = null;
  // }

  // async initializePrisma() {
  //   try {
  //     const prisma = require('./prisma');
  //     this.prisma = prisma;
  //     console.log('✅ Prisma client initialized');
  //     return true;
  //   } catch (error) {
  //     console.error('❌ Failed to initialize Prisma:', error.message);
  //     return false;
  //   }
  }

  async testConnection() {
    try {
      const client = await this.pool.connect();
      const result = await client.query('SELECT NOW()');
      console.log('✅ Database connected successfully at:', result.rows[0].now);
      client.release();
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      console.error('   Connection string:', process.env.DATABASE_URL ? 'Set' : 'Not set');
      console.error('   Error details:', error);
      return false;
    }
  }

  async initializeSchema() {
    const client = await this.pool.connect();
    try {
      const schemaPath = path.join(__dirname, '..', 'schema', 'schema.sql');
      
      if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        console.log('📦 Initializing database schema from SQL...');
        
        const statements = schema
          .split(';')
          .map(s => s.trim())
          .filter(s => s.length > 0);
        
        for (const statement of statements) {
          await client.query(statement);
        }
      } else {
        console.log('📦 No schema.sql found - assuming Prisma manages schema');
      }

      await client.query(`
        CREATE TABLE IF NOT EXISTS cursors (
          id TEXT PRIMARY KEY,
          cursor TEXT NOT NULL,
          block_num BIGINT,
          block_id TEXT
        )
      `);
      
      console.log(' Schema initialized successfully');
      return true;
    } catch (error) {
      console.error(' Schema initialization failed:', error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  async checkTables() {
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name
      `);
      
      console.log(' Existing tables:');
      result.rows.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
      
      return result.rows;
    } catch (error) {
      console.error(' Failed to check tables:', error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  async getCursor(id = 'main') {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT cursor, block_num FROM cursors WHERE id = $1',
        [id]
      );
      
      if (result.rows.length > 0) {
        console.log(`📍 Found cursor at block: ${result.rows[0].block_num}`);
        return result.rows[0].cursor;
      }
      
      console.log(' No cursor found, will start from configured block');
      return null;
    } catch (error) {
      console.error(' Failed to get cursor:', error.message);
      return null;
    } finally {
      client.release();
    }
  }

  async saveCursor(cursor, blockNum, blockId, id = 'main') {
    const client = await this.pool.connect();
    try {
      await client.query(`
        INSERT INTO cursors (id, cursor, block_num, block_id)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) 
        DO UPDATE SET 
          cursor = $2,
          block_num = $3,
          block_id = $4
      `, [id, cursor, blockNum, blockId]);
      
      console.log(` Cursor saved at block: ${blockNum}`);
    } catch (error) {
      console.error(' Failed to save cursor:', error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  // async close() {
  //   await this.pool.end();
  //   console.log('🔌 pg Pool connection closed');

  //   if (this.prisma) {
  //     await this.prisma.$disconnect();
  //     console.log('🔌 Prisma connection closed');
  //   }
  // }
  async close() {
    await this.pool.end();
    console.log('🔌 pg Pool connection closed');
  }
}

module.exports = Database;