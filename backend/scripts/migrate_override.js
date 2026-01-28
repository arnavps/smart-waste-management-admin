const dns = require('dns');

// Override DNS lookup to return the known IPv6 address for the Supabase host
// This bypasses the ENOTFOUND/DNS resolution issues on the local machine
const originalLookup = dns.lookup;
dns.lookup = (hostname, options, callback) => {
    if (typeof options === 'function') {
        callback = options;
        options = {};
    }

    if (hostname === 'db.kgtxrandqqzkljeojhcb.supabase.co') {
        console.log('[DNS Override] Resolving ' + hostname + ' to IPv6...');
        const ip = '2406:da1a:6b0:f60e:2e60:42a6:e07c:5354';
        if (options && options.all) {
            return callback(null, [{ address: ip, family: 6 }]);
        }
        return callback(null, ip, 6);
    }
    return originalLookup(hostname, options, callback);
};

require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function migrate() {
    console.log('Connecting to database...');
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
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
