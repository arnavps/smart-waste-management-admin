require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Manually resolved IPv6 from user's nslookup
// Original: db.kgtxrandqqzkljeojhcb.supabase.co
const IPV6_CONN_STRING = process.env.DATABASE_URL.replace(
    'db.kgtxrandqqzkljeojhcb.supabase.co',
    '[2406:da1a:6b0:f60e:2e60:42a6:e077c:5354]'
);

async function migrate() {
    console.log('Connecting to database via IPv6 to bypass DNS...');
    console.log('Target:', IPV6_CONN_STRING.replace(/:[^:@]*@/, ':****@')); // Mask password

    const client = new Client({
        connectionString: IPV6_CONN_STRING,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Connected successfully!');

        const schemaPath = path.join(__dirname, '../src/database/schema.sql');
        console.log(`Reading schema from ${schemaPath}...`);
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Applying schema...');
        await client.query(schemaSql);
        console.log('Schema applied successfully!');

    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

migrate();
